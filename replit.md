# Discord Music Bot

## Overview
Professional Discord music bot with Lavalink streaming, Spotify integration, and multi-voice channel support. The bot can play different songs in multiple voice channels of the same server simultaneously.

## Features
- 🎵 High-quality music streaming via Lavalink + Kazagumo
- 🎧 Spotify integration - search by song name or URL
- 🔊 Multi-voice channel support in same server
- 🔄 Smart queue management - songs advance automatically
- 🤖 Autoplay feature - plays similar songs from the same artist when queue ends
- 🎨 Fully customizable embeds (purple theme by default)
- ⏰ Auto-delete messages after configurable time
- 🌙 Night mode (10 PM - 6 AM IST) with silent notifications
- 🚫 Public messages only (no DMs)
- 🎯 Clean, professional code structure

## Project Structure
```
.
├── src/
│   ├── bot.js                 # Main entry point
│   ├── commands/              # Bot commands
│   │   ├── play.js           # Play music command
│   │   ├── stop.js           # Stop music command
│   │   ├── autoplay.js       # Toggle autoplay
│   │   ├── queue.js          # Show queue
│   │   ├── skip.js           # Skip current song
│   │   ├── previous.js       # Play previous song
│   │   └── help.js           # Help command
│   ├── handlers/              # Event & command handlers
│   │   ├── commandHandler.js
│   │   └── eventHandler.js
│   ├── events/                # Discord events
│   │   ├── ready.js
│   │   └── messageCreate.js
│   ├── music/                 # Music player manager
│   │   └── manager.js        # Kazagumo/Lavalink manager
│   ├── utils/                 # Utility functions
│   │   ├── spotify.js        # Spotify API integration
│   │   ├── embed.js          # Embed builder utilities
│   │   └── timeUtils.js      # Time & night mode utilities
│   └── config/                # Configuration files
│       ├── settings.json     # Bot settings
│       └── emojis.json       # Custom emojis
├── .env                       # Environment variables (create from .env.example)
└── package.json
```

## Setup Instructions

### 1. Discord Bot Token
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to "Bot" section and create a bot
4. Enable these Privileged Gateway Intents:
   - MESSAGE CONTENT INTENT
   - GUILDS INTENT
   - GUILD VOICE STATES INTENT
5. Copy the bot token

### 2. Spotify API Credentials
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Copy Client ID and Client Secret

### 3. Lavalink Server
You need a Lavalink server running. Options:
- Run locally (download from [Lavalink GitHub](https://github.com/lavalink-devs/Lavalink))
- Use a public Lavalink server
- Use a hosted Lavalink service

### 4. Environment Variables
Create a `.env` file in the root directory with:
```env
DISCORD_TOKEN=your_discord_bot_token_here
SPOTIFY_CLIENT_ID=your_spotify_client_id_here
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret_here

LAVALINK_HOST=localhost
LAVALINK_PORT=2333
LAVALINK_PASSWORD=youshallnotpass
```

### 5. Invite Bot to Server
Use this URL (replace CLIENT_ID with your bot's client ID):
```
https://discord.com/api/oauth2/authorize?client_id=CLIENT_ID&permissions=3147776&scope=bot
```

## Configuration

### settings.json
```json
{
  "prefix": "!",                    // Command prefix
  "embedColor": "#9B59B6",          // Purple color for embeds
  "autoDeleteTime": 30000,          // Auto-delete after 30 seconds
  "nightMode": {
    "enabled": true,
    "startHour": 22,                // 10 PM
    "endHour": 6,                   // 6 AM
    "timezone": "Asia/Kolkata"      // IST timezone
  },
  "lavalink": {
    "nodes": [
      {
        "host": "localhost",
        "port": 2333,
        "password": "youshallnotpass",
        "secure": false
      }
    ]
  },
  "autoplay": {
    "enabled": true                   // Enable autoplay by default
  }
}
```

### emojis.json
Add your custom emoji IDs here:
```json
{
  "play": "▶️",
  "pause": "⏸️",
  "stop": "⏹️",
  "skip": "⏭️",
  "music": "🎵",
  "success": "✅",
  "error": "❌",
  "loading": "⏳",
  "volume": "🔊",
  "queue": "📜"
}
```

## Commands
All commands support aliases for quicker usage:
- `!play` or `!p <song name or URL>` - Play a song (shows "Added to queue" when music is playing)
- `!queue` or `!q` or `!list` - Show current queue
- `!skip` or `!s` or `!next` - Skip current song
- `!previous` or `!prev` or `!back` - Play previous song
- `!autoplay` or `!ap` - Toggle autoplay on/off (plays similar songs when queue ends)
- `!stop` or `!dc` or `!disconnect` or `!leave` - Stop music and disconnect
- `!help` or `!h` or `!commands` - Show all commands

## Recent Changes
- **2025-10-27**: Major feature update - Multi-node failover, playlist support, and performance optimizations
  - **Multi-Node Lavalink**: Added 3 public Lavalink nodes with automatic failover
  - **Owner Notifications**: Bot sends DM to owner when all nodes are down (throttled to prevent spam)
  - **Playlist Support**: Full Spotify playlist/album support with pagination (up to 500 tracks for playlists)
  - **Batch Queuing**: Parallel track loading for playlists/albums (significantly faster)
  - **Help Command Redesign**: Interactive dropdown menu with categories
  - **Aliases Command**: New command to view all command shortcuts
  - **Performance Optimizations**: Added timeouts to API calls, removed excessive logging
  - Fixed queue advancement - songs now play automatically when current song ends
  - Fixed message display - shows "Added to queue" when song is already playing
  - Added autoplay feature - automatically plays similar songs from same artist
  - Added smart filters to exclude movie trailers, clips, and compilations from autoplay
  - Duration filter prevents long compilation videos (max 10 minutes)
  - Added command aliases for quicker usage (!p, !s, !q, etc.)
  - Fixed message deletion - only bot messages are deleted, user commands remain visible
  - Added autoplay notifications - bot announces when autoplay starts a new song
- **2025-10-26**: Initial project setup with full Discord bot structure
  - Added Spotify integration for song search
  - Implemented Lavalink/Kazagumo music streaming
  - Added auto-delete and night mode features
  - Created modular code structure

## Dependencies
- discord.js v14 - Discord API wrapper
- @discordjs/voice - Voice connection handling
- kazagumo v3.3 - Lavalink client with advanced features
- shoukaku v4.1 - WebSocket connection manager for Lavalink
- axios - HTTP requests for Spotify API
- dotenv - Environment variable management
- opusscript - Opus audio codec
- ffmpeg-static - FFmpeg binary

## Notes
- Bot requires Lavalink server to be running before starting
- Multiple players can run simultaneously in different voice channels
- Bot messages auto-delete after configured time, but user commands remain visible
- Night mode suppresses notifications during configured hours
- Spotify integration provides rich metadata for tracks
- Queue automatically advances to next song when current song ends
- Autoplay searches for best match songs from same artist (avoids duplicates from history)
- Autoplay can be toggled per-server using `!autoplay` command
- Autoplay notifications don't auto-delete so users know what's playing
- All commands support quick aliases (e.g., !p for play, !s for skip)
