---
layout: default
title: English
lang: en
nav_order: 1
has_children: true
counterpart: ""
---

{% include lang-switcher.html %}

# Telegram Anonymous to Channel Bot

A Cloudflare Workers Telegram bot that lets users anonymously submit messages to a channel via private chat. Built with grammY, Cloudflare D1, and TypeScript.

## Features

- Anonymous message forwarding to a Telegram channel (text, photos, videos, voice, any media)
- Anti-spam cooldown system with escalating penalties for violations
- Admin ban/unban via channel replies or inline queries
- Channel membership verification (supports multiple locked channels)
- Cron-based cooldown expiry notifications
- Bilingual UI (Farsi and English)

## Pages

- [Deployment Guide](deployment)
- [Local Development](local-development)
- [Configuration Reference](configuration)
- [Troubleshooting](troubleshooting)
