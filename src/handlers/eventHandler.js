import { readdirSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const emojis = JSON.parse(readFileSync(join(__dirname, '../config/emojis.json'), 'utf-8'));

export async function loadEvents(client) {
  const eventsPath = join(__dirname, '../events');
  const eventFiles = readdirSync(eventsPath).filter(file => file.endsWith('.js'));

  for (const file of eventFiles) {
    const filePath = join(eventsPath, file);
    const event = await import(`file://${filePath}`);
    
    if (event.default && 'name' in event.default && 'execute' in event.default) {
      if (event.default.once) {
        client.once(event.default.name, (...args) => event.default.execute(...args, client));
      } else {
        client.on(event.default.name, (...args) => event.default.execute(...args, client));
      }
      console.log(`${emojis.success} Loaded event: ${event.default.name}`);
    } else {
      console.log(`${emojis.error} Warning: Event at ${filePath} is missing required properties.`);
    }
  }
  
  console.log(`${emojis.queue} Loaded ${eventFiles.length} events`);
}
