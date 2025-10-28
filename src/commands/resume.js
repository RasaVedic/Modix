import { getMusicManager } from '../music/manager.js';
import { createSuccessEmbed, createErrorEmbed, emojis } from '../utils/embed.js';
import { isNightMode } from '../utils/timeUtils.js';

export default {
  name: 'resume',
  category: 'Music Control',
  aliases: ['r', 'unpause'],
  description: 'Resume the paused song',
  usage: '!resume',
  async execute(message, args, client) {
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) {
      await message.reply({
        embeds: [createErrorEmbed('You need to be in a voice channel!')],
        allowedMentions: { repliedUser: false }
      });
      return;
    }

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
      
      if (!player) {
        await message.reply({
          embeds: [createErrorEmbed('No music player active!')],
          allowedMentions: { repliedUser: false }
        });
        return;
      }

      if (!player.paused) {
        await message.reply({
          embeds: [createErrorEmbed('Music is not paused!')],
          allowedMentions: { repliedUser: false }
        });
        return;
      }

      player.pause(false);
      
      const nightMode = isNightMode();
      await message.reply({
        embeds: [createSuccessEmbed(`${emojis.play} Resumed the music`)],
        allowedMentions: { repliedUser: false },
        flags: nightMode ? ['SuppressNotifications'] : []
      });
    } catch (error) {
      console.error('Error resuming music:', error);
      
      await message.reply({
        embeds: [createErrorEmbed('Failed to resume music!')],
        allowedMentions: { repliedUser: false }
      });
    }
  }
};
