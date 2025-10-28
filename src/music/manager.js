import { Kazagumo, Plugins } from 'kazagumo';
import { Connectors } from 'shoukaku';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const settings = JSON.parse(readFileSync(join(__dirname, '../config/settings.json'), 'utf-8'));

let kazagumo = null;
let lastNotificationTime = 0;
const NOTIFICATION_COOLDOWN = 300000; // 5 minutes

export function createMusicManager(client) {
  kazagumo = new Kazagumo(
    {
      plugins: [
        new Plugins.PlayerMoved(client)
      ],
      send: (guildId, payload) => {
        const guild = client.guilds.cache.get(guildId);
        if (guild) guild.shard.send(payload);
      }
    },
    new Connectors.DiscordJS(client),
    settings.lavalink.nodes.map(node => ({
      name: node.name || node.host,
      url: `${node.host}:${node.port}`,
      auth: node.password,
      secure: node.secure || false
    })),
    {
      moveOnDisconnect: false,
      resume: false,
      resumeTimeout: 30,
      reconnectTries: 3,
      reconnectInterval: 5,
      restTimeout: 60,
      userAgentSuffix: 'DiscordMusicBot/1.0'
    }
  );

  kazagumo.shoukaku.on('ready', (name) => {
    console.log(`[Lavalink] ✅ Node ${name} is ready and connected`);
  });

  kazagumo.shoukaku.on('error', async (name, error) => {
    console.error(`[Lavalink] ❌ Node ${name} error:`, error);
  });

  kazagumo.shoukaku.on('close', (name, code, reason) => {
    console.log(`[Lavalink] 🔴 Node ${name} closed with code ${code}: ${reason}`);
  });

  kazagumo.shoukaku.on('disconnect', async (name, count) => {
    console.log(`[Lavalink] ⚠️ Node ${name} disconnected. Attempt: ${count}`);
    
    const allNodesDisconnected = Array.from(kazagumo.shoukaku.nodes.values()).every(
      node => node.state !== 2
    );
    
    if (allNodesDisconnected && count === 0) {
      console.error('[Lavalink] 🚨 All nodes are disconnected!');
      const now = Date.now();
      if (now - lastNotificationTime > NOTIFICATION_COOLDOWN) {
        await notifyAllNodesDown(client);
        lastNotificationTime = now;
      }
    }
  });

  kazagumo.on('playerStart', (player, track) => {
    try {
      console.log(`[Music] Playing ${track.title} in guild ${player.guildId}`);
      if (!player.history) {
        player.history = [];
      }
      if (!player.skipAddToHistory) {
        player.skipAddToHistory = false;
      }
    } catch (err) {
      console.error('[Music] Error in playerStart event:', err);
    }
  });

  kazagumo.on('playerEnd', (player, track) => {
    try {
      console.log(`[Music] Track ended ${track.title} in guild ${player.guildId}`);
      if (!player.history) {
        player.history = [];
      }
      
      if (!player.skipAddToHistory) {
        player.history.push(track);
        if (player.history.length > 10) {
          player.history.shift();
        }
      } else {
        player.skipAddToHistory = false;
      }
    } catch (err) {
      console.error('[Music] Error in playerEnd event:', err);
    }
  });

  kazagumo.on('playerEmpty', async (player) => {
    try {
      console.log(`[Music] Queue empty for guild ${player.guildId}`);
      
      const autoplayEnabled = player.data?.get('autoplay') ?? settings.autoplay?.enabled ?? false;
      
      if (autoplayEnabled && player.history && player.history.length > 0) {
        const lastTrack = player.history[player.history.length - 1];
        console.log(`[Music] Autoplay enabled, searching for similar song to: ${lastTrack.title} by ${lastTrack.author}`);
        
        try {
          const searchQuery = `${lastTrack.author} song`;
          const result = await kazagumo.search(searchQuery, { requester: lastTrack.requester });
          
          if (result?.tracks && result.tracks.length > 0) {
            const excludeKeywords = [
              'trailer', 'teaser', 'clip', 'best of', 'compilation', 
              'jukebox', 'mixtape', 'album', 'full movie', 'scene',
              'behind the scenes', 'making', 'interview', 'reaction',
              'lyric video', 'lyrics', 'official video hd'
            ];
            
            const availableTracks = result.tracks.filter(track => {
              const titleLower = track.title.toLowerCase();
              const hasExcludedKeyword = excludeKeywords.some(keyword => 
                titleLower.includes(keyword)
              );
              
              const isInHistory = player.history.some(historyTrack => 
                historyTrack.identifier === track.identifier
              );
              
              const isTooLong = track.length && track.length > 600000;
              
              return !hasExcludedKeyword && !isInHistory && 
                     track.identifier !== lastTrack.identifier && !isTooLong;
            });
            
            if (availableTracks.length > 0) {
              const track = availableTracks[0];
              player.queue.add(track);
              await player.play();
              console.log(`[Music] Autoplay: Added ${track.title} by ${track.author}`);
              
              try {
                const channel = player.data?.get('textChannel');
                if (channel) {
                  const { EmbedBuilder } = await import('discord.js');
                  const sanitizeTitle = (title) => {
                    if (!title) return 'Unknown';
                    let cleanTitle = title.replace(/[^\w\s\-\(\)\[\]]/g, '').trim();
                    if (cleanTitle.length > 30) {
                      cleanTitle = cleanTitle.substring(0, 30) + '...';
                    }
                    return cleanTitle;
                  };
                  const cleanTitle = sanitizeTitle(track.title);
                  const titleLink = track.uri ? `[${cleanTitle}](${track.uri})` : `**${cleanTitle}**`;
                  const embed = new EmbedBuilder()
                    .setColor(settings.embedColor)
                    .setTitle('**Autoplay**')
                    .setDescription(`**Title : ** *${titleLink}*\n**Author:** ${track.author || 'Unknown Artist'}`);
                  
                  if (track.thumbnail) {
                    embed.setThumbnail(track.thumbnail);
                  }
                  
                  await channel.send({ embeds: [embed] });
                }
              } catch (err) {
                console.error('[Music] Error sending autoplay notification:', err);
              }
              
              return;
            }
          }
          
          console.log(`[Music] Autoplay: No suitable tracks found, destroying player`);
        } catch (err) {
          console.error('[Music] Error in autoplay:', err);
        }
      }
      
      console.log(`[Music] Destroying player for guild ${player.guildId}`);
      player.destroy().catch(err => {
        console.error('[Music] Error destroying empty player:', err);
      });
    } catch (err) {
      console.error('[Music] Error in playerEmpty event:', err);
    }
  });

  kazagumo.on('playerCreate', (player) => {
    try {
      console.log(`[Music] Player created for guild ${player.guildId}`);
    } catch (err) {
      console.error('[Music] Error in playerCreate event:', err);
    }
  });

  kazagumo.on('playerDestroy', (player) => {
    try {
      console.log(`[Music] Player destroyed for guild ${player.guildId}`);
    } catch (err) {
      console.error('[Music] Error in playerDestroy event:', err);
    }
  });

  kazagumo.on('playerError', (player, error) => {
    try {
      console.error(`[Music] Player error in guild ${player.guildId}:`, error);
    } catch (err) {
      console.error('[Music] Error in playerError event:', err);
    }
  });

  kazagumo.on('playerStuck', (player, data) => {
    try {
      console.warn(`[Music] Player stuck in guild ${player.guildId}:`, data);
      player.skip().catch(err => {
        console.error('[Music] Error skipping stuck track:', err);
      });
    } catch (err) {
      console.error('[Music] Error in playerStuck event:', err);
    }
  });

  return kazagumo;
}

async function notifyAllNodesDown(client) {
  try {
    const ownerId = process.env.OWNER_ID;
    if (!ownerId) return;

    const owner = await client.users.fetch(ownerId).catch(() => null);
    if (!owner) return;

    const { EmbedBuilder } = await import('discord.js');
    const errorEmbed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('🚨 Critical: All Lavalink Nodes Down')
      .setDescription('All Lavalink nodes are currently disconnected. Music playback is unavailable.')
      .addFields(
        { name: 'Action Required', value: 'Please check the Lavalink servers and restart the bot if needed.' }
      )
      .setTimestamp();

    await owner.send({ embeds: [errorEmbed] }).catch(err => {
      console.error('[Notification] Failed to send DM to owner:', err);
    });
  } catch (err) {
    console.error('[Notification] Error in notifyAllNodesDown:', err);
  }
}

export function getMusicManager() {
  return kazagumo;
}

export async function playTrack(guildId, voiceChannelId, textChannelId, query, requester) {
  if (!kazagumo) {
    throw new Error('Music manager not initialized');
  }

  const availableNodes = Array.from(kazagumo.shoukaku.nodes.values()).filter(
    node => node.state === 2
  );
  
  if (availableNodes.length === 0) {
    throw new Error('*No Lavalink nodes available. Please try again later. The bot owner has been notified.*');
  }

  try {
    let player = kazagumo.players.get(guildId);
    
    if (!player) {
      try {
        player = await kazagumo.createPlayer({
          guildId: guildId,
          voiceId: voiceChannelId,
          textId: textChannelId,
          deaf: true,
          volume: 100
        });
        
        if (!player.data) {
          player.data = new Map();
        }
      } catch (err) {
        console.error('[Music] Error creating player:', err);
        throw new Error(`Failed to create player: ${err.message}`);
      }
    }
    
    if (!player.data) {
      player.data = new Map();
    }
    
    const textChannel = requester.client.channels.cache.get(textChannelId);
    if (textChannel) {
      player.data.set('textChannel', textChannel);
    }

    let result;
    try {
      result = await kazagumo.search(query, { requester });
    } catch (err) {
      console.error('[Music] Error searching for track:', err);
      throw new Error(`Failed to search: ${err.message}`);
    }
    
    if (!result) {
      throw new Error('No search results returned');
    }

    let track = null;
    if (result.tracks && result.tracks.length > 0) {
      track = result.tracks[0];
    } else if (Array.isArray(result) && result.length > 0) {
      track = result[0];
    } else {
      console.error('[Music] No tracks found for query:', query);
      throw new Error(`No tracks found. Make sure your Lavalink server has Spotify plugin enabled.`);
    }
    
    try {
      player.queue.add(track);
    } catch (err) {
      console.error('[Music] Error adding track to queue:', err);
      throw new Error(`Failed to add track to queue: ${err.message}`);
    }

    if (!player.playing && !player.paused) {
      try {
        await player.play();
      } catch (err) {
        console.error('[Music] Error starting playback:', err);
        throw new Error(`Failed to start playback: ${err.message}`);
      }
    }

    return track;
  } catch (error) {
    console.error('[Music] Error in playTrack:', error);
    throw error;
  }
}

export async function batchPlayTracks(guildId, voiceChannelId, textChannelId, trackUrls, requester) {
  if (!kazagumo) {
    throw new Error('Music manager not initialized');
  }

  const availableNodes = Array.from(kazagumo.shoukaku.nodes.values()).filter(
    node => node.state === 2
  );
  
  if (availableNodes.length === 0) {
    throw new Error('No Lavalink nodes available');
  }

  try {
    let player = kazagumo.players.get(guildId);
    
    if (!player) {
      player = await kazagumo.createPlayer({
        guildId: guildId,
        voiceId: voiceChannelId,
        textId: textChannelId,
        deaf: true,
        volume: 100
      });
      
      if (!player.data) {
        player.data = new Map();
      }
    }
    
    if (!player.data) {
      player.data = new Map();
    }
    
    const textChannel = requester.client.channels.cache.get(textChannelId);
    if (textChannel) {
      player.data.set('textChannel', textChannel);
    }

    const results = await Promise.allSettled(
      trackUrls.map(url => kazagumo.search(url, { requester }))
    );

    let addedCount = 0;
    const wasPlaying = player.playing || player.paused;

    for (const result of results) {
      if (result.status === 'fulfilled' && result.value?.tracks?.length > 0) {
        try {
          player.queue.add(result.value.tracks[0]);
          addedCount++;
        } catch (err) {
          console.error('[Music] Error adding track to queue:', err);
        }
      }
    }

    if (!wasPlaying && addedCount > 0) {
      await player.play();
    }

    return addedCount;
  } catch (error) {
    console.error('[Music] Error in batchPlayTracks:', error);
    throw error;
  }
}

export async function stopPlayer(guildId) {
  if (!kazagumo) {
    return false;
  }

  try {
    const player = kazagumo.players.get(guildId);
    
    if (player) {
      try {
        await player.destroy();
        return true;
      } catch (err) {
        console.error('[Music] Error destroying player:', err);
        throw new Error(`Failed to destroy player: ${err.message}`);
      }
    }

    return false;
  } catch (error) {
    console.error('[Music] Error in stopPlayer:', error);
    throw error;
  }
}
