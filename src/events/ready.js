import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const consoleEmojis = {
  success: '✅',
  music: '🎵'
};

export default {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`${consoleEmojis.success} Bot is ready! Logged in as ${client.user.tag}`);
    console.log(`Serving ${client.guilds.cache.size} servers`);
    
    if (client.manager) {
      console.log(`${consoleEmojis.music} Music manager ready`);
    }
    
    client.user.setPresence({
      activities: [{ name: 'Music 🎵', type: 2 }],
      status: 'online'
    });
  }
};
