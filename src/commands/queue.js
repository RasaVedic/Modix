import { EmbedBuilder } from 'discord.js';
import { getMusicManager } from '../music/manager.js';
import { createErrorEmbed, settings, emojis, sanitizeSongTitle } from '../utils/embed.js';
import { isNightMode } from '../utils/timeUtils.js';

export default {
  name: 'queue',
  category: 'Queue Management',
  aliases: ['q', 'list'],
  description: 'Show the current music queue',
  usage: '!queue',
  async execute(message, args, client) {
    try {
      const manager = getMusicManager();
      if (!manager) {
        await message.reply({
          embeds: [createErrorEmbed('Music manager not initialized!')],
          allowedMentions: { repliedUser: false }
        });
        return;
      }

      const player = manager.players.get(message.guild.id);
      
      if (!player || !player.queue.current) {
        await message.reply({
          embeds: [createErrorEmbed('**No music is currently playing!**')],
          allowedMentions: { repliedUser: false }
        });
        return;
      }

      const current = player.queue.current;
      const queue = player.queue;
      
      const embed = new EmbedBuilder()
        .setColor(settings.embedColor)
        .setTitle(`${emojis.queue} Music Queue`);

      const currentDuration = current.length ? `${Math.floor(current.length / 60000)}:${Math.floor((current.length % 60000) / 1000).toString().padStart(2, '0')}` : 'Live';
      const currentTitle = sanitizeSongTitle(current.title);
      const currentTitleLink = current.uri ? `[${currentTitle}](${current.uri})` : `**${currentTitle}**`;
      embed.addFields({
        name: `${emojis.play} Now Playing`,
        value: `${currentTitleLink}\n${current.author || 'Unknown Artist'} | ${currentDuration}`,
        inline: false
      });

      if (queue.size > 0) {
        const upcoming = queue.map((track, index) => {
          const duration = track.length ? `${Math.floor(track.length / 60000)}:${Math.floor((track.length % 60000) / 1000).toString().padStart(2, '0')}` : 'Live';
          const trackTitle = sanitizeSongTitle(track.title);
          const trackTitleLink = track.uri ? `[${trackTitle}](${track.uri})` : trackTitle;
          return `**${index + 1}.** ${trackTitleLink} - ${track.author || 'Unknown'} | ${duration}`;
        }).slice(0, 10).join('\n');
        
        embed.addFields({
          name: `${emojis.music} Up Next (${queue.size} songs)`,
          value: upcoming + (queue.size > 10 ? `\n... and ${queue.size - 10} more` : ''),
          inline: false
        });
      } else {
        embed.addFields({
          name: `${emojis.music} Up Next`,
          value: 'No songs in queue',
          inline: false
        });
      }

      const nightMode = isNightMode();
      await message.reply({
        embeds: [embed],
        allowedMentions: { repliedUser: false },
        flags: nightMode ? ['SuppressNotifications'] : []
      });
    } catch (error) {
      console.error('Error showing queue:', error);
      
      await message.reply({
        embeds: [createErrorEmbed('Failed to show the queue!')],
        allowedMentions: { repliedUser: false }
      });
    }
  }
};
