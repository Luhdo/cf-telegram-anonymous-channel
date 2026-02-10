import { Bot } from "grammy";
import type { UserFromGetMe } from "grammy/types";
import { type Env, type CustomContext, parseConfig } from "./config";
import { handleStart, handleCooldown } from "./handlers/commands";
import { handleMessage } from "./handlers/message";
import { handleCallbackQuery } from "./handlers/callback-query";
import { handleInlineQuery } from "./handlers/inline-query";
import { handleChannelPost } from "./handlers/channel-post";

export function createBot(env: Env): Bot<CustomContext> {
  const botInfo = JSON.parse(env.BOT_INFO) as UserFromGetMe;
  const bot = new Bot<CustomContext>(env.BOT_TOKEN, { botInfo });

  // Attach env and parsed config to every context
  bot.use((ctx, next) => {
    ctx.env = env;
    ctx.config = parseConfig(env);
    return next();
  });

  // Commands (must be registered before the catch-all message handler)
  bot.command("start", handleStart);
  bot.command("cooldown", handleCooldown);

  // Callback queries (inline button presses)
  bot.on("callback_query:data", handleCallbackQuery);

  // Inline queries (admin search)
  bot.on("inline_query", handleInlineQuery);

  // Channel posts (ban command in channel)
  bot.on("channel_post:text", handleChannelPost);

  // Catch-all for private messages (forwarding to channel)
  bot.on("message", handleMessage);

  return bot;
}
