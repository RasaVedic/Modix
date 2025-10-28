import { Collection } from 'discord.js';
import { readdirSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const consoleEmojis = {
  success: '✅',
  error: '❌',
  queue: '📋'
};

export async function loadCommands(client) {
  client.commands = new Collection();
  client.aliases = new Collection();
  
  const commandsPath = join(__dirname, '../commands');
  const commandFiles = readdirSync(commandsPath).filter(file => file.endsWith('.js'));

  for (const file of commandFiles) {
    const filePath = join(commandsPath, file);
    const command = await import(`file://${filePath}`);
    
    if (command.default && 'name' in command.default && 'execute' in command.default) {
      client.commands.set(command.default.name, command.default);
      
      if (command.default.aliases && Array.isArray(command.default.aliases)) {
        command.default.aliases.forEach(alias => {
          client.aliases.set(alias, command.default.name);
        });
      }
      
      console.log(`${consoleEmojis.success} Loaded command: ${command.default.name}`);
    } else {
      console.log(`${consoleEmojis.error} Warning: Command at ${filePath} is missing required properties.`);
    }
  }
  
  console.log(`${consoleEmojis.queue} Loaded ${client.commands.size} commands`);
}
