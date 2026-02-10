import type { CustomContext } from "../config";
import { getUser, createUser, incrementUsage } from "../db";
import { strings } from "../strings";
import { timeRemaining } from "../cooldown";
import { isMember } from "../middleware/auth";

export async function handleStart(ctx: CustomContext): Promise<void> {
  const { config, env } = ctx;
  const from = ctx.from;
  if (!from) return;
  const db = env.DB;

  // Auto-register new users
  const existing = await getUser(db, from.id);
  if (!existing) {
    await createUser(db, {
      id: from.id,
      name: from.first_name + (from.last_name ?? ""),
      username: from.username ?? "",
    });
  }
  await incrementUsage(db, from.id);

  // Check channel membership
  if (!(await isMember(ctx.api, from.id, config.lockedChannels))) {
    await ctx.reply(strings("start-cmd-noMember", config.language), {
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
    try {
      await ctx.deleteMessage();
    } catch {}
    return;
  }

  // Extract param from /start <param>
  const param = ctx.match as string;

  if (!param) {
    // Welcome message
    const name = from.username ? `@${from.username}` : from.first_name;
    await ctx.reply(
      strings("start-cmd-welcome1", config.language) +
        name +
        strings("start-cmd-welcome2", config.language) +
        ` @${config.channelLink}` +
        strings("start-cmd-welcome3", config.language),
      { parse_mode: "HTML" }
    );
    return;
  }

  // Deep link code
  await ctx.reply(strings("start-cmd-code", config.language), {
    parse_mode: "MarkdownV2",
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: strings("start-cmd-getCode", config.language),
            callback_data: `c-${param}`,
          },
        ],
      ],
    },
  });
  try {
    await ctx.deleteMessage();
  } catch {}
}

export async function handleCooldown(ctx: CustomContext): Promise<void> {
  const { config, env } = ctx;
  const from = ctx.from;
  if (!from) return;
  const db = env.DB;

  const user = await getUser(db, from.id);
  if (!user) {
    await ctx.reply(strings("coolDown-cmd-noUser", config.language), {
      parse_mode: "MarkdownV2",
    });
    return;
  }

  await incrementUsage(db, from.id);
  const now = Date.now();

  if (user.cooldown_until < now) {
    await ctx.reply(strings("coolDown-cmd-noCoolDown", config.language), {
      parse_mode: "MarkdownV2",
    });
    return;
  }

  const remaining = timeRemaining(user.cooldown_until);
  const parts: string[] = [];

  const unitKeys = {
    years: "coolDown-cmd-years",
    months: "coolDown-cmd-months",
    weeks: "coolDown-cmd-weeks",
    days: "coolDown-cmd-days",
    hours: "coolDown-cmd-hours",
    minutes: "coolDown-cmd-minutes",
    seconds: "coolDown-cmd-seconds",
  } as const;

  for (const [unit, key] of Object.entries(unitKeys)) {
    const value = remaining[unit as keyof typeof remaining];
    if (value) {
      parts.push(`${value} ${strings(key, config.language)}`);
    }
  }

  await ctx.reply(
    strings("coolDown-cmd-timeRemaining", config.language) +
      parts.join("\u060C ") +
      "*",
    { parse_mode: "MarkdownV2" }
  );
}
