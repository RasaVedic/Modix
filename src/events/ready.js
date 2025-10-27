import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const emojis = JSON.parse(readFileSync(join(__dirname, '../config/emojis.json'), 'utf-8'));

export default {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`${emojis.success} Bot is ready! Logged in as ${client.user.tag}`);
    console.log(`Serving ${client.guilds.cache.size} servers`);
    
    if (client.manager) {
      console.log(`${emojis.music} Music manager ready`);
    }
    
    client.user.setPresence({
      activities: [{ name: `Music ${emojis.music}`, type: 2 }],
      status: 'online'
    });
  }
};
