export interface DbUser {
  id: number;
  name: string;
  username: string;
  usage_count: number;
  cooldown_until: number;
  violation: number;
  banned: string | null;
  invite_link: string | null;
  invite_count: number;
}

export interface DbMessage {
  channel_message_id: number;
  sender_id: number;
  channel_id: number;
}

// ── Users ──

export async function getUser(
  db: D1Database,
  id: number
): Promise<DbUser | null> {
  return db
    .prepare("SELECT * FROM users WHERE id = ?")
    .bind(id)
    .first<DbUser>();
}

export async function createUser(
  db: D1Database,
  user: { id: number; name: string; username: string }
): Promise<void> {
  await db
    .prepare(
      "INSERT OR IGNORE INTO users (id, name, username, usage_count, cooldown_until, violation) VALUES (?, ?, ?, 0, ?, 0)"
    )
    .bind(user.id, user.name, user.username, Date.now())
    .run();
}

export async function incrementUsage(
  db: D1Database,
  id: number
): Promise<void> {
  await db
    .prepare("UPDATE users SET usage_count = usage_count + 1 WHERE id = ?")
    .bind(id)
    .run();
}

export async function incrementViolation(
  db: D1Database,
  id: number
): Promise<void> {
  await db
    .prepare("UPDATE users SET violation = violation + 1 WHERE id = ?")
    .bind(id)
    .run();
}

export async function setCooldown(
  db: D1Database,
  id: number,
  until: number
): Promise<void> {
  await db
    .prepare("UPDATE users SET cooldown_until = ? WHERE id = ?")
    .bind(until, id)
    .run();
}

export async function setBanned(
  db: D1Database,
  id: number,
  reason: string
): Promise<void> {
  await db
    .prepare("UPDATE users SET banned = ? WHERE id = ?")
    .bind(reason, id)
    .run();
}

export async function clearBanned(db: D1Database, id: number): Promise<void> {
  await db
    .prepare("UPDATE users SET banned = NULL WHERE id = ?")
    .bind(id)
    .run();
}

export async function getBannedUsers(db: D1Database): Promise<DbUser[]> {
  const result = await db
    .prepare("SELECT * FROM users WHERE banned IS NOT NULL")
    .all<DbUser>();
  return result.results;
}

export async function getAllUsers(db: D1Database): Promise<DbUser[]> {
  const result = await db.prepare("SELECT * FROM users").all<DbUser>();
  return result.results;
}

// ── Messages ──

export async function getMessage(
  db: D1Database,
  channelMessageId: number
): Promise<DbMessage | null> {
  return db
    .prepare("SELECT * FROM messages WHERE channel_message_id = ?")
    .bind(channelMessageId)
    .first<DbMessage>();
}

export async function createMessage(
  db: D1Database,
  msg: { channelMessageId: number; senderId: number; channelId: number }
): Promise<void> {
  await db
    .prepare(
      "INSERT INTO messages (channel_message_id, sender_id, channel_id) VALUES (?, ?, ?)"
    )
    .bind(msg.channelMessageId, msg.senderId, msg.channelId)
    .run();
}

export async function getRecentMessages(
  db: D1Database,
  limit: number,
  idFilter?: string
): Promise<DbMessage[]> {
  if (idFilter) {
    const result = await db
      .prepare(
        "SELECT * FROM messages WHERE CAST(channel_message_id AS TEXT) LIKE ? ORDER BY channel_message_id DESC LIMIT ?"
      )
      .bind(`%${idFilter}%`, limit)
      .all<DbMessage>();
    return result.results;
  }
  const result = await db
    .prepare("SELECT * FROM messages ORDER BY channel_message_id DESC LIMIT ?")
    .bind(limit)
    .all<DbMessage>();
  return result.results;
}

// ── Cooldown Cron ──

export async function getExpiredCooldowns(
  db: D1Database,
  now: number
): Promise<DbUser[]> {
  const result = await db
    .prepare(
      "SELECT * FROM users WHERE cooldown_until > 0 AND cooldown_until < ? AND banned IS NULL"
    )
    .bind(now)
    .all<DbUser>();
  return result.results;
}

export async function clearCooldown(db: D1Database, id: number): Promise<void> {
  await db
    .prepare("UPDATE users SET cooldown_until = 0 WHERE id = ?")
    .bind(id)
    .run();
}
