import { Client, GatewayIntentBits } from 'discord.js';
import dotenv from 'dotenv';
import { loadCommands } from './handlers/commandHandler.js';
import { loadEvents } from './handlers/eventHandler.js';
import { createMusicManager } from './music/manager.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const consoleEmojis = {
  loading: '⏳',
  success: '✅',
  error: '❌',
  music: '🎵',
  queue: '📋'
};

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.manager = null;

async function init() {
  try {
    console.log(`${consoleEmojis.loading} Starting Discord Music Bot...`);
    
    await loadCommands(client);
    await loadEvents(client);
    
    client.manager = createMusicManager(client);
    
    await client.login(process.env.DISCORD_TOKEN);
    
    console.log(`${consoleEmojis.success} Discord Music Bot is ready!`);
  } catch (error) {
    console.error(`${consoleEmojis.error} Fatal error during initialization:`, error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (error) => {
  console.error(`${consoleEmojis.error} Unhandled promise rejection:`, error);
});

process.on('uncaughtException', (error) => {
  console.error(`${consoleEmojis.error} Uncaught exception:`, error);
  process.exit(1);
});

init();
