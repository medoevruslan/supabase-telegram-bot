create table telegram_clients (
    chat_id bigint primary key,
    username text,
    first_name text,
    last_name text,
    last_message_at timestamp with time zone
);

insert into telegram_clients (username, first_name, last_name, chat_id, last_message_at)
select distinct on (chat_id)
    username,
    first_name,
    last_name,
    chat_id,
    max(sent_at) over (partition by chat_id)
from telegram_messages
where chat_id is not null
order by chat_id, sent_at desc, id desc;

do $$
begin
    if (select count(*) from telegram_clients)
        <> (select count(distinct chat_id) from telegram_messages where chat_id is not null)
    then
        raise exception 'Migration aborted: telegram_clients does not match the distinct users in telegram_messages';
    end if;
end $$;

alter table telegram_messages
    add constraint telegram_messages_chat_id_fkey
    foreign key (chat_id) references telegram_clients (chat_id);

alter table telegram_messages
    drop column username,
    drop column first_name,
    drop column last_name,
    drop column created_at,
    drop column updated_at,
    drop column user_id;
