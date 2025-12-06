import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getSongs } from '../services/songService';
import { getPlaylists } from '../services/playlistService';
import { searchSongs, transformItunesSong } from '../services/itunesService';
import SongCard from '../components/SongCard';
import PlaylistCard from '../components/PlaylistCard';
import Spinner from '../components/Spinner';
import { toast } from 'react-toastify';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [songs, setSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (query) {
      search();
    } else {
      setSongs([]);
      setPlaylists([]);
      setLoading(false);
    }
  }, [query]);

  const search = async () => {
    try {
      setLoading(true);
      
      // Search iTunes for songs
      let itunesResults = [];
      try {
        const itunesSongs = await searchSongs(query, 50);
        itunesResults = itunesSongs.map(transformItunesSong).filter(song => song.audioUrl);
      } catch (error) {
        console.warn('iTunes search failed:', error);
      }

      // Search local playlists
      let localPlaylists = [];
      try {
        const playlistsRes = await getPlaylists();
        const searchLower = query.toLowerCase();
        localPlaylists = (playlistsRes.data || []).filter(
          (playlist) =>
            playlist.name.toLowerCase().includes(searchLower) ||
            playlist.description?.toLowerCase().includes(searchLower)
        );
      } catch (error) {
        console.warn('Failed to load playlists:', error);
      }

      // Also search local uploaded songs (optional)
      let localSongs = [];
      try {
        const songsRes = await getSongs();
        const searchLower = query.toLowerCase();
        localSongs = (songsRes.data || []).filter(
          (song) =>
            song.title.toLowerCase().includes(searchLower) ||
            song.artist.toLowerCase().includes(searchLower) ||
            song.album.toLowerCase().includes(searchLower)
        );
      } catch (error) {
        console.warn('Failed to load local songs:', error);
      }

      // Combine iTunes and local songs (iTunes first, then local)
      setSongs([...itunesResults, ...localSongs]);
      setPlaylists(localPlaylists);

      if (itunesResults.length === 0 && localSongs.length === 0 && localPlaylists.length === 0) {
        toast.info('No results found');
      } else {
        toast.success(`Found ${itunesResults.length + localSongs.length} songs and ${localPlaylists.length} playlists`);
      }
    } catch (error) {
      toast.error('Failed to search');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Search Results
          {query && (
            <span className="text-gray-400 text-xl"> for "{query}"</span>
          )}
        </h1>

        {!query && (
          <p className="text-gray-400">Enter a search query to find songs and playlists</p>
        )}

        {query && songs.length === 0 && playlists.length === 0 && (
          <p className="text-gray-400 text-center py-12">No results found</p>
        )}

        {playlists.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-6">Playlists</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {playlists.map((playlist) => (
                <PlaylistCard key={playlist.id} playlist={playlist} songs={songs} />
              ))}
            </div>
          </section>
        )}

        {songs.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-white mb-6">Songs</h2>
            <div className="space-y-2">
              {songs.map((song) => (
                <SongCard key={song.id} song={song} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default SearchResults;

