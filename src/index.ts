import { webhookCallback } from "grammy";
import { type Env, parseConfig } from "./config";
import { createBot } from "./bot";
import { getExpiredCooldowns, clearCooldown } from "./db";
import { strings } from "./strings";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Webhook setup endpoint
    if (url.pathname === "/setup") {
      const webhookUrl = `${url.origin}/webhook`;
      const res = await fetch(
        `https://api.telegram.org/bot${env.BOT_TOKEN}/setWebhook?url=${encodeURIComponent(webhookUrl)}&allowed_updates=${encodeURIComponent(JSON.stringify(["message", "callback_query", "inline_query", "channel_post"]))}`
      );
      const data = await res.json();
      return new Response(JSON.stringify(data, null, 2), {
        headers: { "content-type": "application/json" },
      });
    }

    // Webhook handler
    if (url.pathname === "/webhook" && request.method === "POST") {
      const bot = createBot(env);
      return webhookCallback(bot, "cloudflare-mod")(request);
    }

    return new Response("OK");
  },

  async scheduled(
    _event: ScheduledEvent,
    env: Env,
    ctx: ExecutionContext
  ): Promise<void> {
    const config = parseConfig(env);
    const now = Date.now();
    const users = await getExpiredCooldowns(env.DB, now);

    const tasks = users.map(async (user) => {
      await clearCooldown(env.DB, user.id);
      try {
        await fetch(
          `https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: user.id,
              text: strings("coolDown-ended", config.language),
            }),
          }
        );
      } catch {
        // Ignore send failures (user may have blocked the bot)
      }
    });

    ctx.waitUntil(Promise.all(tasks));
  },
};
