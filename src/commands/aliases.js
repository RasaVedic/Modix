import { EmbedBuilder } from 'discord.js';
import { settings, emojis } from '../utils/embed.js';

export default {
  name: 'aliases',
  category: 'Information',
  aliases: ['short', 'als', 'cmdshort'],
  description: 'Show all command aliases',
  usage: '!aliases',
  async execute(message, args, client) {
    const commands = client.commands;
    
    let yamlContent = `aliases:\n`;

    const aliasData = [];
    commands.forEach(command => {
      if (command.aliases && command.aliases.length > 0) {
        aliasData.push({ name: command.name, aliases: command.aliases });
      }
    });

    aliasData.sort((a, b) => a.name.localeCompare(b.name));

    aliasData.forEach(data => {
      yamlContent += `  ${data.name}: ➡ ${data.aliases.join(', ➡ ')}\n`;
    });

    if (aliasData.length === 0) {
      yamlContent = `aliases: No aliases found\n`;
    }

    const embed = new EmbedBuilder()
      .setColor(settings.embedColor)
      .setTitle(`${emojis.info} Command Aliases`)
      .setDescription('```yaml\n' + yamlContent + '```')
      .setImage('https://cdn.discordapp.com/attachments/1413041178751799296/1432568158417584181/582b0c52e91fc6213380eae865b9be74.png'); // Full banner as poster
//      .setFooter({ 
  //      text: `Prefix: ${settings.prefix}`
    //  });

    await message.reply({
      embeds: [embed],
      allowedMentions: { repliedUser: false }
    });
  }
};
