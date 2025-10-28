import { getMusicManager } from '../music/manager.js';
import { createSuccessEmbed, createErrorEmbed, sanitizeSongTitle } from '../utils/embed.js';
import { isNightMode } from '../utils/timeUtils.js';

export default {
  name: 'previous',
  category: 'Music Control',
  aliases: ['prev', 'back'],
  description: 'Play the previous song',
  usage: '!previous',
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

      if (!player.history || player.history.length === 0) {
        await message.reply({
          embeds: [createErrorEmbed('No previous track available!')],
          allowedMentions: { repliedUser: false }
        });
        return;
      }

      try {
        const prevTrack = player.history.pop();
        
        if (player.queue.current) {
          player.queue.unshift(player.queue.current);
        }
        
        player.queue.unshift(prevTrack);
        player.skipAddToHistory = true;
        player.skip();
        
        const cleanTitle = sanitizeSongTitle(prevTrack.title);
        const titleLink = prevTrack.uri ? `[${cleanTitle}](${prevTrack.uri})` : `**${cleanTitle}**`;
        
        const nightMode = isNightMode();
        await message.reply({
          embeds: [createSuccessEmbed(`Playing previous: ${titleLink}`)],
          allowedMentions: { repliedUser: false },
          flags: nightMode ? ['SuppressNotifications'] : []
        });
      } catch (err) {
        console.error('[Music] Error playing previous track:', err);
        throw new Error(`Failed to play previous: ${err.message}`);
      }

    } catch (error) {
      console.error('Error playing previous track:', error);
      
      await message.reply({
        embeds: [createErrorEmbed('Failed to play previous song!')],
        allowedMentions: { repliedUser: false }
      });
    }
  }
};
