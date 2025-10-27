import { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } from 'discord.js';
import { settings, emojis } from '../utils/embed.js';
import { isNightMode, getAutoDeleteTime } from '../utils/timeUtils.js';

export default {
  name: 'help',
  category: 'Information',
  aliases: ['h', 'commands'],
  description: 'Show all available commands with dropdown menu',
  usage: '!help',
  async execute(message, args, client) {
    const commands = client.commands;
    const categories = {};

    commands.forEach(command => {
      const category = command.category || 'Other';
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(command);
    });

    const embed = new EmbedBuilder()
      .setColor(settings.embedColor)
      .setTitle(`${emojis.music} Music Bot Help`)
      .setDescription(`Use the dropdown below to view commands by category.\n\nPrefix: **${settings.prefix}**`)
      .setFooter({ text: `Total Commands: ${commands.size} | Auto-delete after ${settings.autoDeleteTime / 1000}s` });

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_category')
      .setPlaceholder('Select a category');

    Object.keys(categories).forEach(category => {
      const emoji = category === 'Music Control' ? emojis.play : 
                    category === 'Queue Management' ? emojis.queue : 
                    emojis.info;
      selectMenu.addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel(category)
          .setDescription(`View ${category} commands`)
          .setValue(category)
          .setEmoji(emoji)
      );
    });

    const row = new ActionRowBuilder().addComponents(selectMenu);

    const nightMode = isNightMode();
    const replyMsg = await message.reply({
      embeds: [embed],
      components: [row],
      allowedMentions: { repliedUser: false },
      flags: nightMode ? ['SuppressNotifications'] : []
    });

    const collector = replyMsg.createMessageComponentCollector({
      filter: i => i.user.id === message.author.id,
      time: 60000
    });

    collector.on('collect', async interaction => {
      const category = interaction.values[0];
      const categoryCommands = categories[category];

      const categoryEmbed = new EmbedBuilder()
        .setColor(settings.embedColor)
        .setTitle(`${emojis.music} ${category} Commands`)
        .setDescription(`Here are all commands in **${category}** category:`)
        .setFooter({ text: `Prefix: ${settings.prefix}` });

      categoryCommands.forEach(cmd => {
        categoryEmbed.addFields({
          name: `${settings.prefix}${cmd.name}`,
          value: `${cmd.description}\nUsage: \`${cmd.usage}\``,
          inline: false
        });
      });

      await interaction.update({ embeds: [categoryEmbed], components: [row] });
    });

    collector.on('end', async () => {
      try {
        await replyMsg.edit({ components: [] });
      } catch (err) {
        console.error('[Help] Error removing components:', err);
      }
    });

    setTimeout(() => {
      replyMsg.delete().catch(() => {});
    }, getAutoDeleteTime());
  }
};
