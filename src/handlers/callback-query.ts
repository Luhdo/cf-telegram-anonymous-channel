import type { CustomContext } from "../config";
import { getUser, setBanned, clearBanned } from "../db";
import { strings } from "../strings";
import { isAdmin } from "../middleware/auth";

export async function handleCallbackQuery(ctx: CustomContext): Promise<void> {
  const { config: _config } = ctx;
  const query = ctx.callbackQuery;
  if (!query?.data) return;
  const data = query.data;

  const [cmd, userId] = data.split("-");

  if (cmd === "ban") return banUser(ctx, Number(userId));
  if (cmd === "unBan") return unBanUser(ctx, Number(userId));
}

async function banUser(ctx: CustomContext, userId: number): Promise<void> {
  const { config, env } = ctx;
  const query = ctx.callbackQuery;
  if (!query) return;

  if (!(await isAdmin(ctx.api, query.from.id, config.channelId))) {
    await ctx.answerCallbackQuery({
      text: strings("noPerm", config.language),
      show_alert: true,
    });
    return;
  }

  await setBanned(env.DB, userId, "banned by callback");
  const user = await getUser(env.DB, userId);

  await ctx.answerCallbackQuery();
  await ctx.editMessageText(
    strings("ban-confirmed", config.language)
      .replace("${name}", user?.name ?? "")
      .replace("${username}", user?.username ?? ""),
    { parse_mode: "MarkdownV2" }
  );

  try {
    await ctx.api.sendMessage(
      userId,
      strings("userBan-message", config.language),
      {
        parse_mode: "MarkdownV2",
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: strings("goto-message", config.language),
                url: `https://t.me/${config.channelLink}/${query.message?.message_id}`,
              },
            ],
          ],
        },
      }
    );
  } catch {}
}

async function unBanUser(ctx: CustomContext, userId: number): Promise<void> {
  const { config, env } = ctx;
  const query = ctx.callbackQuery;
  if (!query) return;

  if (!(await isAdmin(ctx.api, query.from.id, config.channelId))) {
    await ctx.answerCallbackQuery({
      text: strings("noPerm", config.language),
      show_alert: true,
    });
    return;
  }

  await clearBanned(env.DB, userId);
  const user = await getUser(env.DB, userId);

  await ctx.answerCallbackQuery({
    text: strings("userUnbanned", config.language),
    show_alert: true,
  });

  try {
    await ctx.editMessageText(
      strings("unban-confirmed", config.language)
        .replace("${name}", user?.name ?? "")
        .replace("${username}", user?.username ?? ""),
      { parse_mode: "MarkdownV2" }
    );
  } catch {}

  try {
    await ctx.api.sendMessage(
      userId,
      strings("userUnbanned-message", config.language),
      {
        parse_mode: "MarkdownV2",
      }
    );
  } catch {}
}
