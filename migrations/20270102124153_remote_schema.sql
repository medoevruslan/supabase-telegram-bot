CREATE TABLE "public"."telegram_messages" (
  "id"                  bigint                   GENERATED ALWAYS AS IDENTITY NOT NULL,
  "telegram_message_id" bigint                   NOT NULL,
  "telegram_chat_id"    bigint                   NOT NULL,
  "message"             text,
  "sent_at"             timestamp with time zone NOT NULL,
  "telegram_user_id"    bigint,
  "username"            text,
  "first_name"          text,
  "last_name"           text,
  "created_at"          timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at"          timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "telegram_messages_pkey" PRIMARY KEY (id)
);

REVOKE ALL ON SEQUENCE "public"."telegram_messages_id_seq" FROM "anon";

GRANT SELECT, UPDATE, USAGE ON SEQUENCE "public"."telegram_messages_id_seq" TO "anon";

REVOKE ALL ON SEQUENCE "public"."telegram_messages_id_seq" FROM "authenticated";

GRANT SELECT, UPDATE, USAGE ON SEQUENCE "public"."telegram_messages_id_seq" TO "authenticated";

REVOKE ALL ON SEQUENCE "public"."telegram_messages_id_seq" FROM "postgres";

GRANT SELECT, UPDATE, USAGE ON SEQUENCE "public"."telegram_messages_id_seq" TO "postgres";

REVOKE ALL ON SEQUENCE "public"."telegram_messages_id_seq" FROM "service_role";

GRANT SELECT, UPDATE, USAGE ON SEQUENCE "public"."telegram_messages_id_seq" TO "service_role";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."telegram_messages" TO "anon", "authenticated";

REVOKE ALL ON TABLE "public"."telegram_messages" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."telegram_messages" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."telegram_messages" TO "service_role";

