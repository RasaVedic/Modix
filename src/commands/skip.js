import { getMusicManager } from '../music/manager.js';
import { createSuccessEmbed, createErrorEmbed, sanitizeSongTitle } from '../utils/embed.js';
import { isNightMode } from '../utils/timeUtils.js';

export default {
  name: 'skip',
  category: 'Music Control',
  aliases: ['s', 'next'],
  description: 'Skip the current song',
  usage: '!skip',
  async execute(message, args, client) {
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) {
      await message.reply({
        embeds: [createErrorEmbed('**You need to be in a voice channel!**')],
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
      
      if (!player || !player.queue.current) {
        await message.reply({
          embeds: [createErrorEmbed('*No music is currently playing!*')],
          allowedMentions: { repliedUser: false }
        });
        return;
      }

      const skippedTrack = player.queue.current;
      
      try {
        player.skip();
        
        const cleanTitle = sanitizeSongTitle(skippedTrack.title);
        const titleLink = skippedTrack.uri ? `[${cleanTitle}](${skippedTrack.uri})` : `**${cleanTitle}**`;
        
        const nightMode = isNightMode();
        await message.reply({
          embeds: [createSuccessEmbed(`**Skipped:** *${titleLink}*`)],
          allowedMentions: { repliedUser: false },
          flags: nightMode ? ['SuppressNotifications'] : []
        });
      } catch (err) {
        console.error('[Music] Error skipping track:', err);
        throw new Error(`Failed to skip: ${err.message}`);
      }

    } catch (error) {
      console.error('Error skipping track:', error);
      
      await message.reply({
        embeds: [createErrorEmbed('**Failed to skip the song!**')],
        allowedMentions: { repliedUser: false }
      });
    }
  }
};
