import type { InlineQueryResultArticle } from "grammy/types";
import type { CustomContext } from "../config";
import { getBannedUsers } from "../db";
import { isAdmin } from "../middleware/auth";
import { strings } from "../strings";

export async function handleInlineQuery(ctx: CustomContext): Promise<void> {
  const query = ctx.inlineQuery;
  if (!query) return;
  const cmd = query.query.split(" ")[0];

  if (cmd.startsWith("banned")) return handleBanned(ctx);
}

async function handleBanned(ctx: CustomContext): Promise<void> {
  const { config, env } = ctx;
  const query = ctx.inlineQuery;
  if (!query) return;

  if (!(await isAdmin(ctx.api, query.from.id, config.channelId))) return;

  const bannedUsers = await getBannedUsers(env.DB);

  if (!bannedUsers.length) {
    await ctx.answerInlineQuery(
      [
        {
          type: "article",
          id: "1",
          title: strings("no-banned-users", config.language),
          input_message_content: {
            message_text: strings("no-banned-users", config.language),
          },
        },
      ],
      { is_personal: true, cache_time: 0 }
    );
    return;
  }

  const results: InlineQueryResultArticle[] = bannedUsers.map((u) => ({
    type: "article",
    id: String(u.id),
    title: u.name,
    description: u.banned ?? "",
    input_message_content: {
      message_text: strings("banned-user-info", config.language)
        .replace("${name}", u.name)
        .replace("${username}", u.username || strings("empty", config.language))
        .replace("${reason}", u.banned ?? "")
        .replace("${count}", String(u.usage_count)),
      parse_mode: "HTML" as const,
    },
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: strings("unban-button", config.language),
            callback_data: `unBan-${u.id}`,
          },
        ],
      ],
    },
    thumbnail_url: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(u.name)}&radius=50&size=64&backgroundType=gradientLinear&backgroundRotation=180&fontFamily=Georgia`,
    thumbnail_height: 64,
    thumbnail_width: 64,
  }));

  await ctx.answerInlineQuery(results, { is_personal: true, cache_time: 0 });
}
