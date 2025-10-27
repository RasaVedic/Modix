import { getMusicManager } from '../music/manager.js';
import { createSuccessEmbed, createErrorEmbed } from '../utils/embed.js';
import { isNightMode, getAutoDeleteTime } from '../utils/timeUtils.js';

export default {
  name: 'skip',
  category: 'Music Control',
  aliases: ['s', 'next'],
  description: 'Skip the current song',
  usage: '!skip',
  async execute(message, args, client) {
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) {
      const errorMsg = await message.reply({
        embeds: [createErrorEmbed('You need to be in a voice channel!')],
        allowedMentions: { repliedUser: false }
      });
      
      setTimeout(() => {
        errorMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
      
      return;
    }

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

      const skippedTrack = player.queue.current.title;
      
      try {
        player.skip();
        
        const nightMode = isNightMode();
        const replyMsg = await message.reply({
          embeds: [createSuccessEmbed(`Skipped: **${skippedTrack}**`)],
          allowedMentions: { repliedUser: false },
          flags: nightMode ? ['SuppressNotifications'] : []
        });

        setTimeout(() => {
          replyMsg.delete().catch(() => {});
        }, getAutoDeleteTime());
      } catch (err) {
        console.error('[Music] Error skipping track:', err);
        throw new Error(`Failed to skip: ${err.message}`);
      }

    } catch (error) {
      console.error('Error skipping track:', error);
      
      const errorMsg = await message.reply({
        embeds: [createErrorEmbed('Failed to skip the song!')],
        allowedMentions: { repliedUser: false }
      });
      
      setTimeout(() => {
        errorMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
    }
  }
};
