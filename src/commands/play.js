import { GuildMember } from 'discord.js';
import { playTrack, getMusicManager } from '../music/manager.js';
import { createMusicEmbed, createErrorEmbed, createSuccessEmbed } from '../utils/embed.js';
import { isNightMode, getAutoDeleteTime } from '../utils/timeUtils.js';
import spotifyClient from '../utils/spotify.js';

export default {
  name: 'play',
  category: 'Music Control',
  aliases: ['p'],
  description: 'Play a song, playlist, or album from Spotify',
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

    try {
      if (spotifyClient.isSpotifyPlaylist(query)) {
        const playlistData = await spotifyClient.getPlaylistTracks(query);
        
        if (!playlistData || !playlistData.tracks || playlistData.tracks.length === 0) {
          await loadingMsg.edit({
            embeds: [createErrorEmbed('No tracks found in this playlist!')]
          });
          
          setTimeout(() => {
            loadingMsg.delete().catch(() => {});
          }, getAutoDeleteTime());
          
          return;
        }

        await loadingMsg.edit({
          embeds: [createMusicEmbed({ 
            name: `Loading ${playlistData.tracks.length} tracks...`, 
            artist: playlistData.name, 
            duration: null, 
            thumbnail: playlistData.tracks[0].thumbnail 
          }, 'Loading')]
        });

        const manager = getMusicManager();
        const existingPlayer = manager?.players.get(message.guild.id);
        
        let addedCount = 0;
        for (const trackInfo of playlistData.tracks) {
          try {
            await playTrack(
              message.guild.id,
              voiceChannel.id,
              message.channel.id,
              trackInfo.url,
              message.author
            );
            addedCount++;
          } catch (err) {
            console.error(`Failed to add track ${trackInfo.name}:`, err);
          }
        }

        await loadingMsg.edit({
          embeds: [createSuccessEmbed(`✅ Added **${addedCount}** tracks from playlist **${playlistData.name}**`)]
        });

        setTimeout(() => {
          loadingMsg.delete().catch(() => {});
        }, getAutoDeleteTime());

      } else if (spotifyClient.isSpotifyAlbum(query)) {
        const albumData = await spotifyClient.getAlbumTracks(query);
        
        if (!albumData || !albumData.tracks || albumData.tracks.length === 0) {
          await loadingMsg.edit({
            embeds: [createErrorEmbed('No tracks found in this album!')]
          });
          
          setTimeout(() => {
            loadingMsg.delete().catch(() => {});
          }, getAutoDeleteTime());
          
          return;
        }

        await loadingMsg.edit({
          embeds: [createMusicEmbed({ 
            name: `Loading ${albumData.tracks.length} tracks...`, 
            artist: albumData.name, 
            duration: null, 
            thumbnail: albumData.tracks[0].thumbnail 
          }, 'Loading')]
        });

        const manager = getMusicManager();
        const existingPlayer = manager?.players.get(message.guild.id);
        
        let addedCount = 0;
        for (const trackInfo of albumData.tracks) {
          try {
            await playTrack(
              message.guild.id,
              voiceChannel.id,
              message.channel.id,
              trackInfo.url,
              message.author
            );
            addedCount++;
          } catch (err) {
            console.error(`Failed to add track ${trackInfo.name}:`, err);
          }
        }

        await loadingMsg.edit({
          embeds: [createSuccessEmbed(`✅ Added **${addedCount}** tracks from album **${albumData.name}**`)]
        });

        setTimeout(() => {
          loadingMsg.delete().catch(() => {});
        }, getAutoDeleteTime());

      } else {
        let trackInfo = null;
        let spotifyUrl = null;

        if (spotifyClient.isSpotifyUrl(query)) {
          trackInfo = await spotifyClient.getTrackInfo(query);
          spotifyUrl = query;
        } else {
          trackInfo = await spotifyClient.searchTrack(query);
          if (trackInfo && trackInfo.url) {
            spotifyUrl = trackInfo.url;
          }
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
      }

    } catch (error) {
      console.error('Error playing track:', error);
      
      await loadingMsg.edit({
        embeds: [createErrorEmbed(`Failed to play: ${error.message}`)]
      });
      
      setTimeout(() => {
        loadingMsg.delete().catch(() => {});
      }, getAutoDeleteTime());
    }
  }
};
