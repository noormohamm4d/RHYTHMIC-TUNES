import axios from 'axios';

const ITUNES_BASE_URL = 'https://itunes.apple.com';

// iTunes API service - No authentication required!
export const searchSongs = async (term, limit = 50) => {
  try {
    const response = await axios.get(`${ITUNES_BASE_URL}/search`, {
      params: {
        term: term,
        media: 'music',
        entity: 'song',
        limit: limit,
      },
    });
    return response.data.results || [];
  } catch (error) {
    console.error('iTunes API error:', error);
    throw error;
  }
};

export const getFeaturedSongs = async (limit = 20) => {
  try {
    // Get trending songs from various popular artists
    const popularArtists = ['Ed Sheeran', 'Taylor Swift', 'The Weeknd', 'Ariana Grande', 'Billie Eilish', 'Dua Lipa', 'Justin Bieber', 'Adele', 'Coldplay', 'Imagine Dragons'];
    const randomArtist = popularArtists[Math.floor(Math.random() * popularArtists.length)];
    
    const response = await axios.get(`${ITUNES_BASE_URL}/search`, {
      params: {
        term: randomArtist,
        media: 'music',
        entity: 'song',
        limit: limit,
      },
    });
    return response.data.results || [];
  } catch (error) {
    console.error('iTunes API error:', error);
    return [];
  }
};

export const getNewReleases = async (limit = 20) => {
  try {
    // Search for recent releases, focusing on popular genres or general new music
    const currentYear = new Date().getFullYear();
    const terms = [`new music ${currentYear}`, `top hits ${currentYear}`, `latest pop ${currentYear}`, `new rock ${currentYear}`];
    const randomTerm = terms[Math.floor(Math.random() * terms.length)];

    const response = await axios.get(`${ITUNES_BASE_URL}/search`, {
      params: {
        term: randomTerm,
        media: 'music',
        entity: 'song',
        limit: limit,
      },
    });
    return response.data.results || [];
  } catch (error) {
    console.error('iTunes API error:', error);
    return [];
  }
};

// Transform iTunes result to our song format
export const transformItunesSong = (itunesSong) => {
  return {
    id: String(itunesSong.trackId || itunesSong.collectionId || Date.now()),
    title: itunesSong.trackName || 'Unknown',
    artist: itunesSong.artistName || 'Unknown Artist',
    album: itunesSong.collectionName || 'Unknown Album',
    albumArtUrl: itunesSong.artworkUrl100?.replace('100x100bb', '400x400bb') || itunesSong.artworkUrl100 || 'https://via.placeholder.com/400',
    audioUrl: itunesSong.previewUrl || null, // 30-second preview
    duration: Math.floor((itunesSong.trackTimeMillis || 0) / 1000), // Convert ms to seconds
    genre: itunesSong.primaryGenreName || 'Unknown',
    released: itunesSong.releaseDate?.split('T')[0] || new Date().toISOString().split('T')[0],
    trackId: itunesSong.trackId,
    collectionId: itunesSong.collectionId,
    trackViewUrl: itunesSong.trackViewUrl, // Link to full track on iTunes
  };
};




