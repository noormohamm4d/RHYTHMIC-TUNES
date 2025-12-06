import { searchSongs, transformItunesSong } from './itunesService';

/**
 * Smart Queue Service - Generates related/trending songs for continuous playback
 * Similar to Spotify/YouTube Music's auto-play feature
 */

/**
 * Get related songs based on the current song
 * Uses artist, genre, and similar search terms
 */
export const getRelatedSongs = async (currentSong, limit = 20) => {
  try {
    const relatedSongs = [];
    
    // Strategy 1: Search by same artist
    if (currentSong.artist) {
      try {
        const artistResults = await searchSongs(currentSong.artist, Math.min(limit, 10));
        const transformed = artistResults
          .map(transformItunesSong)
          .filter(song => 
            song.audioUrl && 
            song.id !== currentSong.id && 
            song.artist.toLowerCase() === currentSong.artist.toLowerCase()
          );
        relatedSongs.push(...transformed);
      } catch (error) {
        console.warn('Failed to get artist songs:', error);
      }
    }
    
    // Strategy 2: Search by genre
    if (currentSong.genre && relatedSongs.length < limit) {
      try {
        const genreResults = await searchSongs(currentSong.genre, Math.min(limit, 10));
        const transformed = genreResults
          .map(transformItunesSong)
          .filter(song => 
            song.audioUrl && 
            song.id !== currentSong.id &&
            !relatedSongs.find(s => s.id === song.id)
          );
        relatedSongs.push(...transformed);
      } catch (error) {
        console.warn('Failed to get genre songs:', error);
      }
    }
    
    // Strategy 3: Search by album (if available)
    if (currentSong.album && relatedSongs.length < limit) {
      try {
        const albumResults = await searchSongs(`${currentSong.artist} ${currentSong.album}`, Math.min(limit, 5));
        const transformed = albumResults
          .map(transformItunesSong)
          .filter(song => 
            song.audioUrl && 
            song.id !== currentSong.id &&
            !relatedSongs.find(s => s.id === song.id)
          );
        relatedSongs.push(...transformed);
      } catch (error) {
        console.warn('Failed to get album songs:', error);
      }
    }
    
    // Strategy 4: Get trending/popular songs if we still need more
    if (relatedSongs.length < limit) {
      try {
        const trendingTerms = [
          'top hits',
          'popular music',
          'trending songs',
          'chart music',
          'best songs'
        ];
        const randomTerm = trendingTerms[Math.floor(Math.random() * trendingTerms.length)];
        const trendingResults = await searchSongs(randomTerm, limit - relatedSongs.length);
        const transformed = trendingResults
          .map(transformItunesSong)
          .filter(song => 
            song.audioUrl && 
            song.id !== currentSong.id &&
            !relatedSongs.find(s => s.id === song.id)
          );
        relatedSongs.push(...transformed);
      } catch (error) {
        console.warn('Failed to get trending songs:', error);
      }
    }
    
    // Remove duplicates and shuffle
    const uniqueSongs = Array.from(
      new Map(relatedSongs.map(song => [song.id, song])).values()
    );
    
    // Shuffle for variety
    const shuffled = uniqueSongs.sort(() => Math.random() - 0.5);
    
    return shuffled.slice(0, limit);
  } catch (error) {
    console.error('Error generating related songs:', error);
    return [];
  }
};

/**
 * Get trending songs (fallback when no current song context)
 */
export const getTrendingSongs = async (limit = 20) => {
  try {
    const trendingTerms = [
      'top hits',
      'popular music',
      'trending songs',
      'chart music',
      'best songs 2024',
      'latest hits'
    ];
    const randomTerm = trendingTerms[Math.floor(Math.random() * trendingTerms.length)];
    const results = await searchSongs(randomTerm, limit);
    return results.map(transformItunesSong).filter(song => song.audioUrl);
  } catch (error) {
    console.error('Error getting trending songs:', error);
    return [];
  }
};



