CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  username TEXT DEFAULT '',
  usage_count INTEGER DEFAULT 0,
  cooldown_until INTEGER DEFAULT 0,
  violation INTEGER DEFAULT 0,
  banned TEXT DEFAULT NULL,
  invite_link TEXT DEFAULT NULL,
  invite_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS messages (
  channel_message_id INTEGER PRIMARY KEY,
  sender_id INTEGER NOT NULL,
  channel_id INTEGER NOT NULL
);
