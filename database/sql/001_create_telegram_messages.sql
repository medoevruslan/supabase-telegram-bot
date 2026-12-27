create table telegram_messages (
    id bigint generated always as identity primary key,
    telegram_message_id bigint not null,
    telegram_chat_id bigint not null,
    message text,
    sent_at timestamptz not null,
    telegram_user_id bigint,
    username text,
    first_name text,
    last_name text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
