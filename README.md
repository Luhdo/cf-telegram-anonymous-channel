# Telegram Anonymous to Channel Bot

A Cloudflare Workers Telegram bot that lets users anonymously submit messages to a channel via private chat. Built with grammY, Cloudflare D1, and TypeScript.

## Features

- Anonymous message forwarding to a Telegram channel (text, photos, videos, voice, any media)
- Anti-spam cooldown system with escalating penalties for violations
- Admin ban/unban via channel replies or inline queries
- Channel membership verification (supports multiple locked channels)
- Cron-based cooldown expiry notifications
- Bilingual UI (Farsi and English)

## Tech Stack

- [Cloudflare Workers](https://workers.cloudflare.com/) — Serverless runtime
- [grammY](https://grammy.dev/) — Telegram Bot framework
- [Cloudflare D1](https://developers.cloudflare.com/d1/) — SQLite database
- [TypeScript](https://www.typescriptlang.org/)

## Documentation

Full bilingual deployment guide (English + Persian) is available at the docs site:

**[View Documentation](https://ludho0.github.io/telegram-anonymous-to-channel-cloudflare/)**

> After cloning, go to **Settings > Pages** in your GitHub repo and set the source to branch `main`, folder `/docs` to enable your own docs site.

## Development

| Command | Description |
|---------|-------------|
| `npm run dev` | Local dev server (Wrangler, port 8787) |
| `npm run deploy` | Deploy to Cloudflare Workers |
| `npm run db:init:local` | Apply migrations to local D1 |
| `npm run db:init:remote` | Apply migrations to remote D1 |
| `npm run check` | TypeScript + ESLint + Prettier check |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |

## License

[MIT](./LICENSE)
