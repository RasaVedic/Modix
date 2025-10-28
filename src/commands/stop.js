import { stopPlayer } from '../music/manager.js';
import { createSuccessEmbed, createErrorEmbed } from '../utils/embed.js';
import { isNightMode } from '../utils/timeUtils.js';

export default {
  name: 'stop',
  category: 'Music Control',
  aliases: ['dc', 'disconnect', 'leave'],
  description: 'Stop the music and disconnect the bot',
  usage: '!stop',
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
      const stopped = await stopPlayer(message.guild.id);
      
      const nightMode = isNightMode();
      await message.reply({
        embeds: [createSuccessEmbed(stopped ? 'Music stopped and disconnected!' : 'No music is currently playing!')],
        allowedMentions: { repliedUser: false },
        flags: nightMode ? ['SuppressNotifications'] : []
      });
    } catch (error) {
      console.error('Error stopping player:', error);
      
      await message.reply({
        embeds: [createErrorEmbed('Failed to stop the music!')],
        allowedMentions: { repliedUser: false }
      });
    }
  }
};
