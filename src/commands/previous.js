import { getMusicManager } from '../music/manager.js';
import { createSuccessEmbed, createErrorEmbed } from '../utils/embed.js';
import { isNightMode, getAutoDeleteTime } from '../utils/timeUtils.js';

export default {
  name: 'previous',
  category: 'Music Control',
  aliases: ['prev', 'back'],
  description: 'Play the previous song',
  usage: '!previous',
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
      
      if (!player) {
        const errorMsg = await message.reply({
          embeds: [createErrorEmbed('No music player active!')],
          allowedMentions: { repliedUser: false }
        });
        
        setTimeout(() => {
          errorMsg.delete().catch(() => {});
        }, getAutoDeleteTime());
        
        return;
      }

      if (!player.history || player.history.length === 0) {
        const errorMsg = await message.reply({
          embeds: [createErrorEmbed('No previous track available!')],
          allowedMentions: { repliedUser: false }
        });
        
        setTimeout(() => {
          errorMsg.delete().catch(() => {});
        }, getAutoDeleteTime());
        
        return;
      }

      try {
        const prevTrack = player.history.pop();
        player.queue.unshift(prevTrack);
        player.skipAddToHistory = true;
        player.skip();
        
        const nightMode = isNightMode();
        const replyMsg = await message.reply({
          embeds: [createSuccessEmbed(`Playing previous: **${prevTrack.title}**`)],
          allowedMentions: { repliedUser: false },
          flags: nightMode ? ['SuppressNotifications'] : []
        });

        setTimeout(() => {
          replyMsg.delete().catch(() => {});
        }, getAutoDeleteTime());
      } catch (err) {
        console.error('[Music] Error playing previous track:', err);
        throw new Error(`Failed to play previous: ${err.message}`);
      }

    } catch (error) {
      console.error('Error playing previous track:', error);
      
      const errorMsg = await message.reply({
        embeds: [createErrorEmbed('Failed to play previous song!')],
        allowedMentions: { repliedUser: false }
      });
      
      setTimeout(() => {
        errorMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
    }
  }
};
