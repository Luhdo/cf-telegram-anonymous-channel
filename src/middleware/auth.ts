import { type Api } from "grammy";

/**
 * Check if a user is a member of all given chat IDs.
 * Returns true if the user is NOT in "left", "kicked", or "restricted" status for any chat.
 * On API errors, the user is treated as a member (same as original bot).
 */
export async function isMember(
  api: Api,
  userId: number,
  chatIds: number[]
): Promise<boolean> {
  const statuses: boolean[] = [];

  for (const chatId of chatIds) {
    try {
      const member = await api.getChatMember(chatId, userId);
      statuses.push(
        member.status === "left" ||
          member.status === "kicked" ||
          member.status === "restricted"
      );
    } catch {
      statuses.push(false);
    }
  }

  return !statuses.some(Boolean);
}

/**
 * Check if a user is an admin or creator of a channel.
 */
export async function isAdmin(
  api: Api,
  userId: number,
  channelId: number
): Promise<boolean> {
  try {
    const member = await api.getChatMember(channelId, userId);
    return member.status === "administrator" || member.status === "creator";
  } catch {
    return false;
  }
}
