import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const settings = JSON.parse(readFileSync(join(__dirname, '../config/settings.json'), 'utf-8'));
const emojis = JSON.parse(readFileSync(join(__dirname, '../config/emojis.json'), 'utf-8'));

export default {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot) return;
    if (message.channel.type === 1) return;

    const prefix = settings.prefix;
    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    const command = client.commands.get(commandName) 
      || client.commands.get(client.aliases.get(commandName));
    if (!command) return;

    try {
      await command.execute(message, args, client);
    } catch (error) {
      console.error(`Error executing command ${commandName}:`, error);
      
      try {
        await message.reply({
          content: `${emojis.error} There was an error executing this command!`,
          allowedMentions: { repliedUser: false }
        });
      } catch (replyError) {
        console.error('Error sending error message:', replyError);
      }
    }
  }
};
