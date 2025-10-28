import { getMusicManager } from '../music/manager.js';
import { createSuccessEmbed, createErrorEmbed, emojis } from '../utils/embed.js';
import { isNightMode } from '../utils/timeUtils.js';

export default {
  name: 'pause',
  category: 'Music Control',
  aliases: ['pa'],
  description: 'Pause the currently playing song',
  usage: '!pause',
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

      if (player.paused) {
        await message.reply({
          embeds: [createErrorEmbed('Music is already paused!')],
          allowedMentions: { repliedUser: false }
        });
        return;
      }

      player.pause(true);
      
      const nightMode = isNightMode();
      await message.reply({
        embeds: [createSuccessEmbed(`${emojis.pause} Paused the music`)],
        allowedMentions: { repliedUser: false },
        flags: nightMode ? ['SuppressNotifications'] : []
      });
    } catch (error) {
      console.error('Error pausing music:', error);
      
      await message.reply({
        embeds: [createErrorEmbed('Failed to pause music!')],
        allowedMentions: { repliedUser: false }
      });
    }
  }
};
