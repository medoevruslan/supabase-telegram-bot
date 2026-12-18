/**
 * One-command local dev environment for the Telegram bot.
 *
 * Usage:
 *   deno task dev                      # tunnel via ngrok (default)
 *   TUNNEL=cloudflared deno task dev   # tunnel via cloudflared quick tunnel
 *
 * Sequence:
 *   0. preflight checks (Docker, tunnel binary, required variables in functions/.env)
 *   1. supabase start (minimal config, see the "start" task), skipped if already running
 *   2. open a public HTTPS tunnel to the local API (:54321)
 *   3. write the tunnel base URL to TELEGRAM_WEBHOOK_URL in functions/.env
 *      (set-webhook appends /functions/v1/telegram-bot itself)
 *   4. serve Edge Functions (they read functions/.env at startup, hence the order)
 *   5. check the public URL is reachable, call set-webhook, then confirm with
 *      Telegram's getWebhookInfo
 *
 * Ctrl+C stops the tunnel and the functions server. Supabase containers keep
 * running; stop them with `deno task stop`.
 */

const API = "http://127.0.0.1:54321";
const ENV_FILE = "functions/.env";
const FUNCTION_PATH = "/functions/v1/telegram-bot";
const TUNNEL = (Deno.env.get("TUNNEL") ?? "ngrok").toLowerCase();
const CLOUDFLARED_METRICS = "127.0.0.1:20250";

const children: Deno.ChildProcess[] = [];

function log(message: string) {
  console.log(`\x1b[36m[dev]\x1b[0m ${message}`);
}

function fail(message: string): never {
  console.error(`\x1b[31m[dev] ${message}\x1b[0m`);
  shutdown(1);
}

function shutdown(code = 0): never {
  for (const child of children) {
    try {
      child.kill("SIGTERM");
    } catch {
      // already exited
    }
  }
  Deno.exit(code);
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

/** Retry `fn` until it returns a value or the timeout expires. */
async function waitFor<T>(
  what: string,
  fn: () => Promise<T | undefined>,
  timeoutMs = 60_000,
): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const value = await fn();
      if (value !== undefined) return value;
    } catch {
      // not ready yet
    }
    await sleep(1000);
  }
  return fail(`Timed out waiting for ${what}`);
}

async function run(cmd: string, args: string[]): Promise<number> {
  try {
    const { code } = await new Deno.Command(cmd, {
      args,
      stdout: "null",
      stderr: "null",
    }).output();
    return code;
  } catch {
    return 127; // binary not found
  }
}

async function readEnvFile(): Promise<Record<string, string>> {
  const vars: Record<string, string> = {};
  let text: string;
  try {
    text = await Deno.readTextFile(ENV_FILE);
  } catch {
    return fail(`${ENV_FILE} not found. Create it with the bot variables.`);
  }
  for (const line of text.split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (match) vars[match[1]] = match[2].trim();
  }
  return vars;
}

async function portInUse(port: number): Promise<boolean> {
  try {
    const conn = await Deno.connect({ hostname: "127.0.0.1", port });
    conn.close();
    return true;
  } catch {
    return false;
  }
}

async function preflight(): Promise<Record<string, string>> {
  if (await run("docker", ["info"]) !== 0) {
    fail("Docker is not running. Start Docker Desktop (or OrbStack) first.");
  }
  if (await run("supabase", ["--version"]) !== 0) {
    fail(
      "Supabase CLI not found. Install it: brew install supabase/tap/supabase",
    );
  }
  if (TUNNEL !== "ngrok" && TUNNEL !== "cloudflared") {
    fail(`Unknown TUNNEL "${TUNNEL}". Use "ngrok" or "cloudflared".`);
  }
  if (await run(TUNNEL, ["--version"]) !== 0) {
    fail(`${TUNNEL} not found. Install it: brew install ${TUNNEL}`);
  }
  const tunnelPort = TUNNEL === "ngrok" ? 4040 : 20250;
  if (await portInUse(tunnelPort)) {
    fail(
      `Port ${tunnelPort} is busy: another ${TUNNEL} is already running. Stop it first.`,
    );
  }
  const vars = await readEnvFile();
  const missing = ["TELEGRAM_TOKEN", "TELEGRAM_WEBHOOK_SECRET"].filter((k) =>
    !vars[k]
  );
  if (missing.length) fail(`Missing in ${ENV_FILE}: ${missing.join(", ")}`);
  return vars;
}

async function startSupabase() {
  if (await run("supabase", ["status"]) === 0) {
    log("Supabase is already running");
    return;
  }
  log("Starting Supabase (deno task start)...");
  const { code } = await new Deno.Command(Deno.execPath(), {
    args: ["task", "start"],
    stdout: "inherit",
    stderr: "inherit",
  }).output();
  if (code !== 0) fail("Supabase failed to start");
}

async function startTunnel(): Promise<string> {
  log(`Opening ${TUNNEL} tunnel to ${API}...`);
  if (TUNNEL === "ngrok") {
    children.push(
      new Deno.Command("ngrok", {
        args: ["http", "54321", "--log=stdout"],
        stdout: "null",
        stderr: "null",
      }).spawn(),
    );
    return await waitFor("the ngrok tunnel", async () => {
      const res = await fetch("http://127.0.0.1:4040/api/tunnels");
      const data = await res.json();
      return data.tunnels?.find((t: { public_url: string }) =>
        t.public_url.startsWith("https://")
      )?.public_url;
    });
  }
  if (TUNNEL === "cloudflared") {
    children.push(
      new Deno.Command("cloudflared", {
        args: ["tunnel", "--url", API, "--metrics", CLOUDFLARED_METRICS],
        stdout: "null",
        stderr: "null",
      }).spawn(),
    );
    return await waitFor("the cloudflared tunnel", async () => {
      const res = await fetch(`http://${CLOUDFLARED_METRICS}/quicktunnel`);
      const { hostname } = await res.json();
      return hostname ? `https://${hostname}` : undefined;
    });
  }
  return fail(`Unknown TUNNEL "${TUNNEL}". Use "ngrok" or "cloudflared".`);
}

async function writeWebhookUrl(webhookUrl: string) {
  let text = "";
  try {
    text = await Deno.readTextFile(ENV_FILE);
  } catch {
    // the file will be created
  }
  const line = `TELEGRAM_WEBHOOK_URL=${webhookUrl}`;
  const next = /^TELEGRAM_WEBHOOK_URL=.*$/m.test(text)
    ? text.replace(/^TELEGRAM_WEBHOOK_URL=.*$/m, line)
    : `${text}${text && !text.endsWith("\n") ? "\n" : ""}${line}\n`;
  await Deno.writeTextFile(ENV_FILE, next);
  log(`Wrote TELEGRAM_WEBHOOK_URL to ${ENV_FILE}`);
}

function serveFunctions() {
  log("Serving Edge Functions...");
  children.push(
    new Deno.Command("supabase", {
      args: ["functions", "serve", "--env-file", ENV_FILE],
      stdout: "inherit",
      stderr: "inherit",
    }).spawn(),
  );
}

/** A 401 means the function is up and rejected the request for a missing secret. */
async function postStatus(url: string): Promise<number | undefined> {
  const res = await fetch(url, { method: "POST" });
  await res.body?.cancel();
  return res.status === 401 ? res.status : undefined;
}

async function registerWebhook(publicUrl: string) {
  await waitFor(
    "telegram-bot locally",
    () => postStatus(`${API}${FUNCTION_PATH}`),
  );
  await waitFor(
    "the public tunnel URL to reach telegram-bot",
    () => postStatus(`${publicUrl}${FUNCTION_PATH}`),
    90_000,
  );
  log("Registering the Telegram webhook...");
  const res = await fetch(`${API}/functions/v1/set-webhook`, {
    method: "POST",
  });
  const result = await res.json();
  if (!result.ok) fail(`set-webhook failed: ${JSON.stringify(result)}`);
  log(`Webhook set: ${result.description ?? "ok"}`);
}

/** Ask Telegram what it actually has registered. */
async function verifyWebhook(token: string, expectedUrl: string) {
  const res = await fetch(
    `https://api.telegram.org/bot${token}/getWebhookInfo`,
  );
  const { result } = await res.json();
  if (result?.url !== expectedUrl) {
    fail(`Telegram has a different webhook: ${result?.url || "(none)"}`);
  }
  log(`Telegram confirms: ${result.url}`);
  log(`Pending updates: ${result.pending_update_count}`);
  if (result.last_error_message) {
    log(
      `Last error (may be from an earlier tunnel): ${result.last_error_message}`,
    );
  }
}

Deno.addSignalListener("SIGINT", () => shutdown());
Deno.addSignalListener("SIGTERM", () => shutdown());

const vars = await preflight();
await startSupabase();
const publicUrl = await startTunnel();
log(`Tunnel: ${publicUrl}`);
await writeWebhookUrl(publicUrl);
serveFunctions();
await registerWebhook(publicUrl);
await verifyWebhook(vars.TELEGRAM_TOKEN, `${publicUrl}${FUNCTION_PATH}`);
log("Ready. The bot is live. Press Ctrl+C to stop the tunnel and functions.");

// Keep running while the functions server is alive.
await children[children.length - 1].status;
fail("The functions server stopped unexpectedly");
