import type { CustomContext } from "../config";
import {
  getUser,
  incrementUsage,
  incrementViolation,
  setCooldown,
  createMessage,
} from "../db";
import { strings } from "../strings";
import { getCoolDown } from "../cooldown";
import { isMember } from "../middleware/auth";

export async function handleMessage(ctx: CustomContext): Promise<void> {
  const { config, env } = ctx;
  const message = ctx.message;
  if (!message) return;

  // Only process private chats
  if (message.chat.type !== "private") return;

  const from = message.from;
  if (!from) return;

  const db = env.DB;

  const user = await getUser(db, from.id);
  if (!user) {
    await ctx.reply(strings("coolDown-cmd-noUser", config.language), {
      reply_parameters: { message_id: message.message_id },
      parse_mode: "MarkdownV2",
    });
    return;
  }

  await incrementUsage(db, from.id);

  // Check if banned
  if (user.banned) {
    await ctx.reply(
      strings("message-banned1", config.language) +
        user.banned +
        strings("message-banned2", config.language),
      {
        reply_parameters: { message_id: message.message_id },
        parse_mode: "MarkdownV2",
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: strings("botOwner", config.language),
                url: `https://t.me/${config.ownerUsername}`,
              },
            ],
          ],
        },
      }
    );
    return;
  }

  // Check channel membership
  if (!(await isMember(ctx.api, from.id, config.lockedChannels))) {
    await ctx.reply(strings("message-noMember", config.language), {
      reply_parameters: { message_id: message.message_id },
      parse_mode: "MarkdownV2",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: config.channelName,
              url: `https://t.me/${config.channelLink}`,
            },
          ],
        ],
      },
    });
    return;
  }

  const coolDown = getCoolDown();
  const now = Date.now();

  // Cooldown violation
  if (now < user.cooldown_until) {
    const penalty = coolDown * (user.violation + 1);
    const newCooldownEnd = user.cooldown_until + penalty * 60 * 1000;
    const remainingMinutes = Math.round((newCooldownEnd - now) / 60 / 1000);

    await ctx.reply(
      strings("message-violation", config.language)
        .replace("${coolDown}", String(remainingMinutes))
        .replace("${violation}", String(penalty)),
      {
        reply_parameters: { message_id: message.message_id },
        parse_mode: "MarkdownV2",
      }
    );

    await incrementViolation(db, from.id);
    await setCooldown(db, from.id, newCooldownEnd);
    return;
  }

  // Forward or copy the message to channel
  let sentMessageId: number;

  try {
    if (message.forward_origin) {
      const result = await ctx.api.forwardMessage(
        config.channelId,
        message.chat.id,
        message.message_id
      );
      sentMessageId = result.message_id;
    } else {
      const result = await ctx.api.copyMessage(
        config.channelId,
        message.chat.id,
        message.message_id
      );
      sentMessageId = result.message_id;
    }
  } catch {
    return;
  }

  // Store message mapping
  await createMessage(db, {
    channelMessageId: sentMessageId,
    senderId: from.id,
    channelId: config.channelId,
  });

  // Send success message
  await ctx.reply(
    strings("message-coolDown", config.language).replace(
      "${coolDown}",
      String(coolDown)
    ),
    {
      reply_parameters: { message_id: message.message_id },
      parse_mode: "MarkdownV2",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: strings("goto-message", config.language),
              url: `https://t.me/${config.channelLink}/${sentMessageId}`,
            },
          ],
        ],
      },
    }
  );

  // Set new cooldown
  await setCooldown(db, from.id, Date.now() + coolDown * 60 * 1000);
}
