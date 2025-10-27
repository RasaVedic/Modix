import { GuildMember } from 'discord.js';
import { playTrack, getMusicManager } from '../music/manager.js';
import { createMusicEmbed, createErrorEmbed } from '../utils/embed.js';
import { isNightMode, getAutoDeleteTime } from '../utils/timeUtils.js';
import spotifyClient from '../utils/spotify.js';

export default {
  name: 'play',
  category: 'Music Control',
  aliases: ['p'],
  description: 'Play a song from Spotify',
  usage: '!play <song name or Spotify URL>',
  async execute(message, args, client) {
    if (!args.length) {
      const errorMsg = await message.reply({
        embeds: [createErrorEmbed('Please provide a song name or Spotify URL!')],
        allowedMentions: { repliedUser: false }
      });
      
      setTimeout(() => {
        errorMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
      
      return;
    }

    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) {
      const errorMsg = await message.reply({
        embeds: [createErrorEmbed('You need to be in a voice channel to play music!')],
        allowedMentions: { repliedUser: false }
      });
      
      setTimeout(() => {
        errorMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
      
      return;
    }

    const permissions = voiceChannel.permissionsFor(message.client.user);
    if (!permissions.has('Connect') || !permissions.has('Speak')) {
      const errorMsg = await message.reply({
        embeds: [createErrorEmbed('I need permissions to join and speak in your voice channel!')],
        allowedMentions: { repliedUser: false }
      });
      
      setTimeout(() => {
        errorMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
      
      return;
    }

    const query = args.join(' ');
    const nightMode = isNightMode();
    
    const loadingMsg = await message.reply({
      embeds: [createMusicEmbed({ name: 'Searching...', artist: query, duration: null, thumbnail: null }, 'Loading')],
      allowedMentions: { repliedUser: false },
      flags: nightMode ? ['SuppressNotifications'] : []
    });

    let trackInfo = null;
    let spotifyUrl = null;

    try {
      if (spotifyClient.isSpotifyUrl(query)) {
        trackInfo = await spotifyClient.getTrackInfo(query);
        spotifyUrl = query;
      } else {
        trackInfo = await spotifyClient.searchTrack(query);
        if (trackInfo && trackInfo.url) {
          spotifyUrl = trackInfo.url;
        }
      }
    } catch (error) {
      console.error('Spotify API error:', error);
      await loadingMsg.edit({
        embeds: [createErrorEmbed('Failed to search on Spotify. Please try again!')]
      });
      
      setTimeout(() => {
        loadingMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
      
      return;
    }

    if (!spotifyUrl || !trackInfo) {
      await loadingMsg.edit({
        embeds: [createErrorEmbed('No song found on Spotify!')]
      });
      
      setTimeout(() => {
        loadingMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
      
      return;
    }

    try {
      const manager = getMusicManager();
      const existingPlayer = manager?.players.get(message.guild.id);
      const wasPlaying = existingPlayer && (existingPlayer.playing || existingPlayer.paused);
      
      const track = await playTrack(
        message.guild.id,
        voiceChannel.id,
        message.channel.id,
        spotifyUrl,
        message.author
      );

      const finalTrackInfo = trackInfo || {
        name: track.title,
        artist: track.author || 'Unknown Artist',
        duration: track.duration,
        thumbnail: track.thumbnail || null
      };

      const embedType = wasPlaying ? 'Queue' : 'Playing';
      
      await loadingMsg.edit({
        embeds: [createMusicEmbed(finalTrackInfo, embedType)]
      });

      setTimeout(() => {
        loadingMsg.delete().catch(() => {});
      }, getAutoDeleteTime());

    } catch (error) {
      console.error('Error playing track:', error);
      
      await loadingMsg.edit({
        embeds: [createErrorEmbed(`Failed to play the track: ${error.message}`)]
      });
      
      setTimeout(() => {
        loadingMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
    }
  }
};
