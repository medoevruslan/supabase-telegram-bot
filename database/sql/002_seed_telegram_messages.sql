insert into telegram_messages
    (telegram_message_id, telegram_chat_id, message, sent_at, telegram_user_id, username, first_name, last_name)
values
    (1, 100000001, 'Hello!', '2026-12-20 09:00:00+00', 200000001, 'alice_k', 'Alice', 'Kim'),
    (2, 100000001, 'How are you?', '2026-12-20 09:01:30+00', 200000001, 'alice_k', 'Alice', 'Kim'),
    (3, 100000001, '/start', '2026-12-20 09:05:00+00', 200000001, 'alice_k', 'Alice', 'Kim'),
    (1, 100000002, 'Good morning', '2026-12-21 07:45:00+00', 200000002, 'bob_s', 'Bob', 'Smith'),
    (2, 100000002, 'What is the weather today?', '2026-12-21 07:46:10+00', 200000002, 'bob_s', 'Bob', 'Smith'),
    (3, 100000002, '/help', '2026-12-21 07:50:00+00', 200000002, 'bob_s', 'Bob', 'Smith'),
    (1, 100000003, 'Test message', '2026-12-22 12:00:00+00', 200000003, null, 'Carol', null),
    (2, 100000003, 'Another test message', '2026-12-22 12:02:00+00', 200000003, null, 'Carol', null),
    (1, 100000004, 'Thanks!', '2026-12-23 18:30:00+00', 200000004, 'dave_m', 'Dave', 'Miller'),
    (2, 100000004, 'See you tomorrow', '2026-12-23 18:31:00+00', 200000004, 'dave_m', 'Dave', 'Miller');
