import { EmbedBuilder } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const settings = JSON.parse(readFileSync(join(__dirname, '../config/settings.json'), 'utf-8'));
const emojis = JSON.parse(readFileSync(join(__dirname, '../config/emojis.json'), 'utf-8'));

export function createEmbed(title, description, type = 'info') {
  const embed = new EmbedBuilder()
    .setColor(settings.embedColor)
    .setTimestamp();

  if (title) {
    let emoji = '';
    switch (type) {
      case 'success':
        emoji = emojis.success;
        break;
      case 'error':
        emoji = emojis.error;
        break;
      case 'music':
        emoji = emojis.music;
        break;
      case 'loading':
        emoji = emojis.loading;
        break;
      default:
        emoji = '';
    }
    embed.setTitle(`${emoji} ${title}`);
  }

  if (description) {
    embed.setDescription(description);
  }

  return embed;
}

export function createMusicEmbed(trackInfo, action = 'playing') {
  let title;
  if (action.toLowerCase() === 'queue') {
    title = `${emojis.queue} Added to Queue`;
  } else if (action.toLowerCase() === 'loading') {
    title = `${emojis.loading} Loading...`;
  } else {
    title = `${emojis.music} Now ${action}`;
  }
  
  const embed = new EmbedBuilder()
    .setColor(settings.embedColor)
    .setTitle(title)
    .setDescription(`**${trackInfo.name}**\n${trackInfo.artist}`)
    .setTimestamp();

  if (trackInfo.thumbnail) {
    embed.setThumbnail(trackInfo.thumbnail);
  }

  if (trackInfo.duration) {
    const minutes = Math.floor(trackInfo.duration / 60000);
    const seconds = Math.floor((trackInfo.duration % 60000) / 1000);
    embed.addFields({ name: 'Duration', value: `${minutes}:${seconds.toString().padStart(2, '0')}`, inline: true });
  }

  return embed;
}

export function createErrorEmbed(message) {
  return createEmbed('Error', message, 'error');
}

export function createSuccessEmbed(message) {
  return createEmbed('Success', message, 'success');
}

export { emojis, settings };
