import axios from 'axios';

class SpotifyClient {
  constructor() {
    this.clientId = process.env.SPOTIFY_CLIENT_ID;
    this.clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  async getAccessToken() {
    if (this.accessToken && this.tokenExpiry > Date.now()) {
      return this.accessToken;
    }

    try {
      const response = await axios.post(
        'https://accounts.spotify.com/api/token',
        'grant_type=client_credentials',
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': 'Basic ' + Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')
          },
          timeout: 5000
        }
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + ((response.data.expires_in - 60) * 1000);
      return this.accessToken;
    } catch (error) {
      console.error('Error getting Spotify access token:', error.message);
      throw error;
    }
  }

  async searchTrack(query) {
    try {
      const token = await this.getAccessToken();
      
      const response = await axios.get('https://api.spotify.com/v1/search', {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        params: {
          q: query,
          type: 'track',
          limit: 1,
          market: 'US'
        },
        timeout: 5000
      });

      if (response.data.tracks.items.length === 0) {
        return null;
      }

      const track = response.data.tracks.items[0];
      
      return {
        name: track.name,
        artist: track.artists.map(a => a.name).join(', '),
        url: track.external_urls.spotify,
        uri: track.uri,
        duration: track.duration_ms,
        thumbnail: track.album.images[0]?.url || null,
        isrc: track.external_ids?.isrc || null
      };
    } catch (error) {
      console.error('Error searching Spotify track:', error.message);
      return null;
    }
  }

  async getTrackInfo(spotifyUrl) {
    try {
      const token = await this.getAccessToken();
      const trackId = this.extractTrackId(spotifyUrl);
      
      if (!trackId) {
        return null;
      }

      const response = await axios.get(`https://api.spotify.com/v1/tracks/${trackId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        timeout: 5000
      });

      const track = response.data;
      
      return {
        name: track.name,
        artist: track.artists.map(a => a.name).join(', '),
        url: track.external_urls.spotify,
        uri: track.uri,
        duration: track.duration_ms,
        thumbnail: track.album.images[0]?.url || null,
        isrc: track.external_ids?.isrc || null
      };
    } catch (error) {
      console.error('Error getting Spotify track info:', error.message);
      return null;
    }
  }

  extractTrackId(url) {
    const match = url.match(/track\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
  }

  isSpotifyUrl(url) {
    return url.includes('spotify.com/track/') || url.includes('spotify.com/playlist/') || url.includes('spotify.com/album/');
  }

  isSpotifyPlaylist(url) {
    return url.includes('spotify.com/playlist/');
  }

  isSpotifyAlbum(url) {
    return url.includes('spotify.com/album/');
  }

  extractPlaylistId(url) {
    const match = url.match(/playlist\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
  }

  extractAlbumId(url) {
    const match = url.match(/album\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
  }

  async getPlaylistTracks(playlistUrl) {
    try {
      const token = await this.getAccessToken();
      const playlistId = this.extractPlaylistId(playlistUrl);
      
      if (!playlistId) {
        return null;
      }

      let allTracks = [];
      let nextUrl = `https://api.spotify.com/v1/playlists/${playlistId}`;
      let playlistName = null;

      while (nextUrl && allTracks.length < 500) {
        const response = await axios.get(nextUrl, {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        });

        if (!playlistName) {
          playlistName = response.data.name;
        }

        const items = response.data.tracks ? response.data.tracks.items : response.data.items;
        
        const tracks = items.filter(item => item.track).map(item => {
          const track = item.track;
          return {
            name: track.name,
            artist: track.artists.map(a => a.name).join(', '),
            url: track.external_urls.spotify,
            uri: track.uri,
            duration: track.duration_ms,
            thumbnail: track.album.images?.[0]?.url || null,
            isrc: track.external_ids?.isrc || null
          };
        });

        allTracks = allTracks.concat(tracks);

        nextUrl = response.data.tracks ? response.data.tracks.next : response.data.next;
      }

      return {
        name: playlistName,
        tracks: allTracks,
        total: allTracks.length
      };
    } catch (error) {
      console.error('Error getting Spotify playlist:', error.message);
      return null;
    }
  }

  async getAlbumTracks(albumUrl) {
    try {
      const token = await this.getAccessToken();
      const albumId = this.extractAlbumId(albumUrl);
      
      if (!albumId) {
        return null;
      }

      let allTracks = [];
      let nextUrl = `https://api.spotify.com/v1/albums/${albumId}`;
      let albumName = null;
      let albumThumbnail = null;

      while (nextUrl && allTracks.length < 200) {
        const response = await axios.get(nextUrl, {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        });

        if (!albumName) {
          albumName = response.data.name;
          albumThumbnail = response.data.images?.[0]?.url || null;
        }

        const items = response.data.tracks ? response.data.tracks.items : response.data.items;
        
        const tracks = items.map(track => {
          return {
            name: track.name,
            artist: track.artists.map(a => a.name).join(', '),
            url: track.external_urls.spotify,
            uri: track.uri,
            duration: track.duration_ms,
            thumbnail: albumThumbnail,
            isrc: track.external_ids?.isrc || null
          };
        });

        allTracks = allTracks.concat(tracks);

        nextUrl = response.data.tracks ? response.data.tracks.next : response.data.next;
      }

      return {
        name: albumName,
        tracks: allTracks,
        total: allTracks.length
      };
    } catch (error) {
      console.error('Error getting Spotify album:', error.message);
      return null;
    }
  }
}

export default new SpotifyClient();
