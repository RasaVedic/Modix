import { getMusicManager } from '../music/manager.js';
import { createErrorEmbed, createSuccessEmbed, emojis } from '../utils/embed.js';
import { getAutoDeleteTime } from '../utils/timeUtils.js';

export default {
  name: 'autoplay',
  category: 'Music Control',
  aliases: ['ap', 'auto'],
  description: 'Toggle autoplay on or off',
  usage: '!autoplay',
  async execute(message, args, client) {
    const manager = getMusicManager();
    const player = manager?.players.get(message.guild.id);

    if (!player) {
      const errorMsg = await message.reply({
        embeds: [createErrorEmbed('No music is currently playing!')],
        allowedMentions: { repliedUser: false }
      });
      
      setTimeout(() => {
        errorMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
      
      return;
    }

    if (!player.data) {
      player.data = new Map();
    }

    const currentAutoplay = player.data.get('autoplay') ?? true;
    const newAutoplay = !currentAutoplay;
    player.data.set('autoplay', newAutoplay);

    const statusMsg = await message.reply({
      embeds: [createSuccessEmbed(`${emojis.music} Autoplay is now **${newAutoplay ? 'enabled' : 'disabled'}**`)],
      allowedMentions: { repliedUser: false }
    });

    setTimeout(() => {
      statusMsg.delete().catch(() => {});
    }, getAutoDeleteTime());
  }
};
