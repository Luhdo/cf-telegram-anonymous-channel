import { type Context } from "grammy";

export interface Env {
  DB: D1Database;
  BOT_TOKEN: string;
  BOT_INFO: string;
  LANGUAGE: string;
  CHANNEL_ID: string;
  CHANNEL_LINK: string;
  CHANNEL_NAME: string;
  LOCKED_CHANNELS: string;
  OWNER_ID: string;
  OWNER_USERNAME: string;
}

export interface BotConfig {
  language: "fa" | "en";
  channelId: number;
  channelLink: string;
  channelName: string;
  lockedChannels: number[];
  ownerId: number;
  ownerUsername: string;
}

export function parseConfig(env: Env): BotConfig {
  return {
    language: env.LANGUAGE as "fa" | "en",
    channelId: Number(env.CHANNEL_ID),
    channelLink: env.CHANNEL_LINK,
    channelName: env.CHANNEL_NAME,
    lockedChannels: JSON.parse(env.LOCKED_CHANNELS),
    ownerId: Number(env.OWNER_ID),
    ownerUsername: env.OWNER_USERNAME,
  };
}

export interface CustomContext extends Context {
  env: Env;
  config: BotConfig;
}
