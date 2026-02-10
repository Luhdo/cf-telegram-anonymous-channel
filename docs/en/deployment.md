---
layout: default
title: Deployment Guide
lang: en
parent: English
nav_order: 1
counterpart: deployment
---

{% include lang-switcher.html %}

# Deploying the Telegram Bot to Cloudflare Workers

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- A [Cloudflare account](https://dash.cloudflare.com/sign-up)
- A Telegram bot token from [@BotFather](https://t.me/BotFather)

## 1. Clone and Install Dependencies

```bash
git clone https://github.com/Ludho0/telegram-anonymous-to-channel-cloudflare.git
cd telegram-anonymous-to-channel-cloudflare
npm install
```

## 2. Authenticate with Cloudflare

```bash
npx wrangler login
```

This opens a browser window to authorize Wrangler with your Cloudflare account.

## 3. Create the D1 Database

```bash
npx wrangler d1 create telegram-bot-db
```

This outputs a `database_id`. Copy it and replace the value in `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "telegram-bot-db"
database_id = "paste-your-database-id-here"
```

## 4. Apply the Database Schema

```bash
npm run db:init:remote
```

This runs `migrations/0001_init.sql` against your remote D1 database, creating the `users` and `messages` tables.

## 5. Get Your Bot Info

Open this URL in your browser (replace `<TOKEN>` with your bot token):

```
https://api.telegram.org/bot<TOKEN>/getMe
```

Copy the JSON object inside the `"result"` field. It looks like this:

```json
{"id":123456789,"is_bot":true,"first_name":"MyBot","username":"MyBot","can_join_groups":true,"can_read_all_group_messages":false,"supports_inline_queries":true}
```

## 6. Set Secrets

```bash
npx wrangler secret put BOT_TOKEN
# Paste your bot token when prompted

npx wrangler secret put BOT_INFO
# Paste the JSON from step 5 when prompted
```

## 7. Configure Environment Variables

Edit `wrangler.toml` and update the `[vars]` section with your values. See the [Configuration Reference](configuration) for details on each variable.

## 8. Deploy

```bash
npx wrangler deploy
```

Wrangler prints the worker URL, e.g.:

```
https://telegram-bot.your-subdomain.workers.dev
```

## 9. Register the Webhook

Open this URL in your browser (or use `curl`):

```
https://telegram-bot.your-subdomain.workers.dev/setup
```

You should see a JSON response with `"ok": true`. This tells Telegram to send all updates to your worker.

## 10. Verify

Send `/start` to your bot on Telegram. It should respond with the welcome message.

---

## Cron Trigger

The worker includes a cron trigger (`*/1 * * * *`) that runs every minute to notify users when their cooldown has expired. This is configured automatically in `wrangler.toml` and activates on deploy — no extra setup needed.

You can monitor cron executions in the [Cloudflare dashboard](https://dash.cloudflare.com/) under **Workers & Pages > your worker > Triggers > Cron Triggers**.

## Updating

After making code changes:

```bash
npx wrangler deploy
```

The webhook URL stays the same — no need to re-register it.
