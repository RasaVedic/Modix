import { EmbedBuilder } from 'discord.js';
import { settings, emojis } from '../utils/embed.js';
import { isNightMode, getAutoDeleteTime } from '../utils/timeUtils.js';

export default {
  name: 'aliases',
  category: 'Information',
  aliases: [],
  description: 'Show all command aliases',
  usage: '!aliases',
  async execute(message, args, client) {
    const commands = client.commands;
    const embed = new EmbedBuilder()
      .setColor(settings.embedColor)
      .setTitle(`${emojis.info} Command Aliases`)
      .setDescription('Quick shortcuts for commands:')
      .setFooter({ text: `Prefix: ${settings.prefix}` });

    const aliasData = [];
    commands.forEach(command => {
      if (command.aliases && command.aliases.length > 0) {
        aliasData.push({
          name: command.name,
          aliases: command.aliases
        });
      }
    });

    aliasData.sort((a, b) => a.name.localeCompare(b.name));

    aliasData.forEach(data => {
      embed.addFields({
        name: `${settings.prefix}${data.name}`,
        value: data.aliases.map(alias => `\`${settings.prefix}${alias}\``).join(', '),
        inline: true
      });
    });

    if (aliasData.length === 0) {
      embed.setDescription('No command aliases found.');
    }

    const nightMode = isNightMode();
    const replyMsg = await message.reply({
      embeds: [embed],
      allowedMentions: { repliedUser: false },
      flags: nightMode ? ['SuppressNotifications'] : []
    });

    setTimeout(() => {
      replyMsg.delete().catch(() => {});
    }, getAutoDeleteTime());
  }
};
