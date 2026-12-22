INSERT INTO users (email, display_name, created_at)
VALUES
  ('anna@example.com',  'Анна',  '2026-11-01T09:00:00Z'),
  ('boris@example.com', 'Борис', '2026-11-01T09:05:00Z'),
  ('vera@example.com',  'Вера',  '2026-11-01T09:10:00Z');

INSERT INTO posts (title, body, author_id, created_at)
VALUES
  ('Первый пост',
   'Привет, микроблог! Здесь я буду писать заметки об учёбе.',
   (SELECT id FROM users WHERE email = 'anna@example.com'),
   '2026-11-02T10:00:00Z'),
  ('Заметки про Express',
   'Роутер, контроллер, сервис — и у каждого своя работа.',
   (SELECT id FROM users WHERE email = 'boris@example.com'),
   '2026-11-03T12:30:00Z'),
  ('Зачем нужен пул соединений',
   'Открывать соединение с базой на каждый запрос — слишком дорого.',
   (SELECT id FROM users WHERE email = 'boris@example.com'),
   '2026-11-04T08:15:00Z'),
  ('Параметры $1 и $2',
   'Значения от клиента никогда не склеиваются с текстом SQL-запроса.',
   (SELECT id FROM users WHERE email = 'vera@example.com'),
   '2026-11-05T17:45:00Z'),
  ('Итоги недели',
   'Разобрались со слоями и наконец подключили настоящую базу.',
   (SELECT id FROM users WHERE email = 'anna@example.com'),
   '2026-11-06T19:00:00Z');

INSERT INTO comments (body, post_id, author_id, created_at)
VALUES
  ('С почином!',
   (SELECT id FROM posts WHERE title = 'Первый пост'),
   (SELECT id FROM users WHERE email = 'boris@example.com'),
   '2026-11-02T10:20:00Z'),
  ('Буду читать.',
   (SELECT id FROM posts WHERE title = 'Первый пост'),
   (SELECT id FROM users WHERE email = 'vera@example.com'),
   '2026-11-02T11:00:00Z'),
  ('А валидацию куда положить?',
   (SELECT id FROM posts WHERE title = 'Заметки про Express'),
   (SELECT id FROM users WHERE email = 'anna@example.com'),
   '2026-11-03T13:00:00Z'),
  ('В отдельное middleware перед контроллером.',
   (SELECT id FROM posts WHERE title = 'Заметки про Express'),
   (SELECT id FROM users WHERE email = 'boris@example.com'),
   '2026-11-03T13:10:00Z'),
  ('Хорошо объяснено, спасибо.',
   (SELECT id FROM posts WHERE title = 'Параметры $1 и $2'),
   (SELECT id FROM users WHERE email = 'anna@example.com'),
   '2026-11-05T18:00:00Z'),
  ('Согласна, неделя была насыщенной.',
   (SELECT id FROM posts WHERE title = 'Итоги недели'),
   (SELECT id FROM users WHERE email = 'vera@example.com'),
   '2026-11-06T19:30:00Z');
