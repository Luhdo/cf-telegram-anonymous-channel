import type { CustomContext } from "../config";
import { getMessage, getUser, setBanned } from "../db";
import { strings } from "../strings";

export async function handleChannelPost(ctx: CustomContext): Promise<void> {
  const { config: _config } = ctx;
  const message = ctx.channelPost;
  if (!message) return;

  if (!message.text?.startsWith("ban")) return;

  await handleBan(ctx);
}

async function handleBan(ctx: CustomContext): Promise<void> {
  const { config, env } = ctx;
  const message = ctx.channelPost;
  if (!message) return;
  const db = env.DB;

  // Must be a reply to a message
  const replyTo = message.reply_to_message;
  if (!replyTo) {
    try {
      await ctx.api.deleteMessage(message.chat.id, message.message_id);
    } catch {}
    return;
  }

  // Look up original sender
  const msg = await getMessage(db, replyTo.message_id);
  if (!msg) {
    try {
      await ctx.api.deleteMessage(message.chat.id, message.message_id);
    } catch {}
    return;
  }

  // Parse ban reason
  const args = (message.text ?? "").split(" ");
  args.shift(); // Remove "ban"
  const reason = args.length
    ? args.join(" ")
    : strings("userBan-noReason", config.language);

  // Ban the user
  await setBanned(db, msg.sender_id, reason);

  const user = await getUser(db, msg.sender_id);

  // Send confirmation to channel
  await ctx.api.sendMessage(
    message.chat.id,
    strings("ban-confirmed-reason", config.language)
      .replace("${name}", user?.name ?? "")
      .replace("${username}", user?.username ?? "")
      .replace("${reason}", reason),
    {
      parse_mode: "MarkdownV2",
      reply_parameters: { message_id: message.message_id },
    }
  );

  // Notify the banned user
  try {
    await ctx.api.sendMessage(
      msg.sender_id,
      strings("userBan-message1", config.language) + reason,
      {
        parse_mode: "MarkdownV2",
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: strings("goto-message", config.language),
                url: `https://t.me/${config.channelLink}/${message.message_id}`,
              },
            ],
          ],
        },
      }
    );
  } catch {}
}
