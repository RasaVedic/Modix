# Discord Music Bot 🎵

Professional Discord music bot with Lavalink streaming, Spotify integration, and multi-voice channel support.

## ✨ Features

- 🎧 **High-Quality Streaming** - Lavalink integration via Moonlink.js
- 🎵 **Spotify Integration** - Search songs by name or paste Spotify URLs
- 🔊 **Multi-Voice Channel** - Play different songs in multiple VCs simultaneously
- 🎨 **Customizable Embeds** - Purple theme by default, fully configurable
- ⏰ **Auto-Delete Messages** - Keeps channels clean (30 seconds default)
- 🌙 **Night Mode** - Silent notifications from 10 PM - 6 AM IST
- 🚫 **Public Only** - All messages in public channels, no DMs
- 🎯 **Clean Architecture** - Modular, professional code structure

## 📁 Project Structure

```
discord-music-bot/
├── src/
│   ├── bot.js                    # Main entry point
│   ├── commands/                 # Bot commands
│   │   ├── play.js              # Play music
│   │   ├── stop.js              # Stop & disconnect
│   │   └── help.js              # Help command
│   ├── events/                  # Discord events
│   │   ├── ready.js             # Bot ready event
│   │   └── messageCreate.js     # Message handler
│   ├── handlers/                # Loaders
│   │   ├── commandHandler.js    # Command loader
│   │   └── eventHandler.js      # Event loader
│   ├── music/                   # Music system
│   │   └── manager.js           # Moonlink manager
│   ├── utils/                   # Utilities
│   │   ├── spotify.js           # Spotify API
│   │   ├── embed.js             # Embed builder
│   │   └── timeUtils.js         # Time utilities
│   └── config/                  # Configuration
│       ├── settings.json        # Bot settings
│       └── emojis.json          # Custom emojis
├── package.json
├── .env                         # Environment variables
└── README.md
```

## 🚀 Setup

### 1. Prerequisites

- Node.js 18+ installed
- Discord Bot Token
- Spotify API credentials
- Lavalink server (running)

### 2. Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create new application
3. Go to **Bot** section → Create bot
4. **Enable Required Intents:**
   - ✅ MESSAGE CONTENT INTENT
   - ✅ SERVER MEMBERS INTENT
   - ✅ GUILDS INTENT
   - ✅ GUILD VOICE STATES INTENT
5. Copy bot token
6. Go to **OAuth2 → URL Generator**
   - Scopes: `bot`
   - Permissions: `Send Messages`, `Embed Links`, `Connect`, `Speak`, `Use Voice Activity`
7. Use generated URL to invite bot to your server

### 3. Spotify API Setup

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create new app
3. Copy **Client ID** and **Client Secret**

### 4. Lavalink Server Setup

You need a Lavalink server running. Choose one option:

#### Option A: Use Public Lavalink Server
Search for public Lavalink servers online and update `src/config/settings.json`

#### Option B: Run Lavalink Locally
1. Download latest Lavalink from [GitHub](https://github.com/lavalink-devs/Lavalink/releases)
2. Create `application.yml`:
```yaml
server:
  port: 2333
  address: 0.0.0.0
lavalink:
  server:
    password: "youshallnotpass"
```
3. Run: `java -jar Lavalink.jar`

### 5. Environment Variables

The bot uses Replit Secrets for environment variables. These are already configured:
- `DISCORD_TOKEN` - Your Discord bot token
- `SPOTIFY_CLIENT_ID` - Spotify Client ID
- `SPOTIFY_CLIENT_SECRET` - Spotify Client Secret

### 6. Configure Lavalink Connection

Edit `src/config/settings.json`:
```json
{
  "lavalink": {
    "nodes": [
      {
        "host": "your-lavalink-host",
        "port": 2333,
        "password": "your-password",
        "secure": false
      }
    ]
  }
}
```

### 7. Run the Bot

```bash
npm start
```

## ⚙️ Configuration

### `src/config/settings.json`

```json
{
  "prefix": "!",
  "embedColor": "#9B59B6",
  "autoDeleteTime": 30000,
  "nightMode": {
    "enabled": true,
    "startHour": 22,
    "endHour": 6,
    "timezone": "Asia/Kolkata"
  },
  "lavalink": {
    "nodes": [...]
  }
}
```

| Setting | Description | Default |
|---------|-------------|---------|
| `prefix` | Command prefix | `!` |
| `embedColor` | Embed color (hex) | `#9B59B6` (Purple) |
| `autoDeleteTime` | Auto-delete after (ms) | `30000` (30s) |
| `nightMode.enabled` | Enable night mode | `true` |
| `nightMode.startHour` | Night mode start (24h) | `22` (10 PM) |
| `nightMode.endHour` | Night mode end (24h) | `6` (6 AM) |
| `nightMode.timezone` | Timezone | `Asia/Kolkata` |

### `src/config/emojis.json`

Customize emojis used in the bot. You can replace with custom Discord emoji IDs:

```json
{
  "play": "▶️",
  "pause": "⏸️",
  "stop": "⏹️",
  "music": "🎵",
  "success": "✅",
  "error": "❌"
}
```

To use custom Discord emojis:
```json
{
  "music": "<:custom_music:123456789012345678>"
}
```

## 🎮 Commands

| Command | Description | Example |
|---------|-------------|---------|
| `!play <query>` | Play a song | `!play Shape of You` |
| `!play <url>` | Play from Spotify URL | `!play https://open.spotify.com/track/...` |
| `!stop` | Stop music & disconnect | `!stop` |
| `!help` | Show all commands | `!help` |

## 🎯 How It Works

1. **User sends `!play` command** in a Discord channel
2. Bot **searches Spotify** for the song using your query
3. **Retrieves ISRC** code from Spotify for best quality match
4. **Searches Lavalink** for the track using ISRC
5. **Streams audio** to the voice channel
6. **Displays rich embed** with song info
7. **Auto-deletes** messages after configured time
8. During **night mode** (10 PM - 6 AM IST), notifications are silent

## 🔧 Troubleshooting

### Bot doesn't respond to commands
- Check bot has `MESSAGE CONTENT INTENT` enabled
- Verify bot has permissions in the channel
- Check prefix in `settings.json`

### Music doesn't play
- **Most Common:** Lavalink server not running or incorrect connection details
- Check Lavalink logs for connection status
- Verify Spotify credentials are correct
- Ensure bot has `Connect` and `Speak` permissions in voice channel

### Bot disconnects immediately
- Check Lavalink server is accessible
- Verify node configuration in `settings.json`

### "No tracks found" error
- Check Spotify API credentials
- Try different search query
- Check Lavalink server has search sources enabled

## 📝 Notes

- **Lavalink Required:** Bot cannot play music without a working Lavalink server
- **Multi-VC Support:** Can play different songs in multiple voice channels of the same server
- **Auto-Play:** Automatically plays next song in queue (if queue system is extended)
- **Clean Messages:** All command responses auto-delete to keep channels clean
- **Night Mode:** Suppresses ping notifications during configured hours

## 🛠️ Dependencies

- `discord.js` ^14.x - Discord API wrapper
- `@discordjs/voice` - Voice connection handling
- `moonlink.js` - Lavalink client library
- `axios` - HTTP requests for Spotify API
- `dotenv` - Environment variables
- `opusscript` - Audio codec
- `ffmpeg-static` - Audio processing

## 📄 License

ISC

## 🤝 Contributing

Feel free to customize and extend the bot for your needs!

---

**Note:** Make sure you have a Lavalink server running before using the bot. Without Lavalink, the bot will connect to Discord but won't be able to play music.
