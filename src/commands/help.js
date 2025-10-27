import { EmbedBuilder } from 'discord.js';
import { settings, emojis } from '../utils/embed.js';
import { isNightMode, getAutoDeleteTime } from '../utils/timeUtils.js';

export default {
  name: 'help',
  aliases: ['h', 'commands'],
  description: 'Show all available commands',
  async execute(message, args, client) {
    const embed = new EmbedBuilder()
      .setColor(settings.embedColor)
      .setTitle(`${emojis.music} Music Bot Commands`)
      .setDescription('Here are all available commands:')
      .addFields(
        { name: `${settings.prefix}play (p) <song name or URL>`, value: 'Play a song from Spotify', inline: false },
        { name: `${settings.prefix}queue (q, list)`, value: 'Show the current music queue', inline: false },
        { name: `${settings.prefix}skip (s, next)`, value: 'Skip the current song', inline: false },
        { name: `${settings.prefix}previous (prev, back)`, value: 'Play the previous song', inline: false },
        { name: `${settings.prefix}autoplay (ap)`, value: 'Toggle autoplay on/off', inline: false },
        { name: `${settings.prefix}stop (dc, disconnect, leave)`, value: 'Stop the music and disconnect', inline: false },
        { name: `${settings.prefix}help (h, commands)`, value: 'Show this help message', inline: false }
      )
      .setFooter({ text: `Prefix: ${settings.prefix} | Auto-delete after ${settings.autoDeleteTime / 1000}s` })
   //   .setTimestamp();

    const nightMode = isNightMode();
    const replyMsg = await message.reply({
      embeds: [embed],
      allowedMentions: { repliedUser: false },
      flags: nightMode ? ['SuppressNotifications'] : []
    });

    setTimeout(() => {
      replyMsg.delete().catch(() => {});
    }, getAutoDeleteTime());
  }
};
7