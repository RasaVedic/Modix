import { stopPlayer } from '../music/manager.js';
import { createSuccessEmbed, createErrorEmbed } from '../utils/embed.js';
import { isNightMode, getAutoDeleteTime } from '../utils/timeUtils.js';

export default {
  name: 'stop',
  category: 'Music Control',
  aliases: ['dc', 'disconnect', 'leave'],
  description: 'Stop the music and disconnect the bot',
  usage: '!stop',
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
      const stopped = await stopPlayer(message.guild.id);
      
      const nightMode = isNightMode();
      const replyMsg = await message.reply({
        embeds: [createSuccessEmbed(stopped ? 'Music stopped and disconnected!' : 'No music is currently playing!')],
        allowedMentions: { repliedUser: false },
        flags: nightMode ? ['SuppressNotifications'] : []
      });

      setTimeout(() => {
        replyMsg.delete().catch(() => {});
      }, getAutoDeleteTime());

    } catch (error) {
      console.error('Error stopping player:', error);
      
      const errorMsg = await message.reply({
        embeds: [createErrorEmbed('Failed to stop the music!')],
        allowedMentions: { repliedUser: false }
      });
      
      setTimeout(() => {
        errorMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
    }
  }
};
