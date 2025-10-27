import { EmbedBuilder } from 'discord.js';
import { getMusicManager } from '../music/manager.js';
import { createErrorEmbed, settings, emojis } from '../utils/embed.js';
import { isNightMode, getAutoDeleteTime } from '../utils/timeUtils.js';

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
        const errorMsg = await message.reply({
          embeds: [createErrorEmbed('Music manager not initialized!')],
          allowedMentions: { repliedUser: false }
        });
        
        setTimeout(() => {
          errorMsg.delete().catch(() => {});
        }, getAutoDeleteTime());
        
        return;
      }

      const player = manager.players.get(message.guild.id);
      
      if (!player || !player.queue.current) {
        const errorMsg = await message.reply({
          embeds: [createErrorEmbed('No music is currently playing!')],
          allowedMentions: { repliedUser: false }
        });
        
        setTimeout(() => {
          errorMsg.delete().catch(() => {});
        }, getAutoDeleteTime());
        
        return;
      }

      const current = player.queue.current;
      const queue = player.queue;
      
      const embed = new EmbedBuilder()
        .setColor(settings.embedColor)
        .setTitle(`${emojis.queue} Music Queue`)
       // .setTimestamp();

      const currentDuration = current.length ? `${Math.floor(current.length / 60000)}:${Math.floor((current.length % 60000) / 1000).toString().padStart(2, '0')}` : 'Live';
      embed.addFields({
        name: `${emojis.play} Now Playing`,
        value: `**${current.title}**\n${current.author || 'Unknown Artist'} | ${currentDuration}`,
        inline: false
      });

      if (queue.size > 0) {
        const upcoming = queue.map((track, index) => {
          const duration = track.length ? `${Math.floor(track.length / 60000)}:${Math.floor((track.length % 60000) / 1000).toString().padStart(2, '0')}` : 'Live';
          return `**${index + 1}.** ${track.title} - ${track.author || 'Unknown'} | ${duration}`;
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
      const replyMsg = await message.reply({
        embeds: [embed],
        allowedMentions: { repliedUser: false },
        flags: nightMode ? ['SuppressNotifications'] : []
      });

      setTimeout(() => {
        replyMsg.delete().catch(() => {});
      }, getAutoDeleteTime());

    } catch (error) {
      console.error('Error showing queue:', error);
      
      const errorMsg = await message.reply({
        embeds: [createErrorEmbed('Failed to show the queue!')],
        allowedMentions: { repliedUser: false }
      });
      
      setTimeout(() => {
        errorMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
    }
  }
};
