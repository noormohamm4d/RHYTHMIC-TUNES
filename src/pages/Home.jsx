import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPlaylists } from '../services/playlistService';
import { getFeaturedSongs, getNewReleases, transformItunesSong } from '../services/itunesService';
import { usePlayerContext } from '../context/PlayerContext';
import PlaylistCard from '../components/PlaylistCard';
import SongCard from '../components/SongCard';
import Spinner from '../components/Spinner';
import { toast } from 'react-toastify';

const Home = () => {
  const navigate = useNavigate();
  const player = usePlayerContext();
  const [featuredPlaylists, setFeaturedPlaylists] = useState([]);
  const [newReleases, setNewReleases] = useState([]);
  const [allSongs, setAllSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    // Refresh recently played on mount
    if (player.refreshRecentlyPlayed) {
      player.refreshRecentlyPlayed();
    }
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load playlists (may fail if JSON-Server isn't running, that's OK)
      let playlistsData = [];
      try {
        const playlistsRes = await getPlaylists();
        playlistsData = playlistsRes.data || [];
      } catch (err) {
        console.warn('Playlists not available (JSON-Server may not be running):', err);
      }

      // Load iTunes songs
      const [featuredSongs, newSongs] = await Promise.all([
        getFeaturedSongs(20).catch(() => []),
        getNewReleases(20).catch(() => []),
      ]);

      const transformedNewSongs = (newSongs || []).map(transformItunesSong).filter(song => song.audioUrl);
      const transformedFeaturedSongs = (featuredSongs || []).map(transformItunesSong).filter(song => song.audioUrl);
      
      // Show playlists (up to 6)
      setFeaturedPlaylists(playlistsData.slice(0, 6));
      
      // Use new releases if available, otherwise fallback to featured songs
      const finalNewReleases = transformedNewSongs.length > 0 
        ? transformedNewSongs.slice(0, 10)
        : transformedFeaturedSongs.slice(0, 10);
      setNewReleases(finalNewReleases);
      
      setAllSongs([...transformedNewSongs, ...transformedFeaturedSongs]);
    } catch (error) {
      toast.error('Failed to load some data. Please check your connection.');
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

  const nextUp = player.getNextUp();
  const recentSongs = player.recentlyPlayed.slice(0, 10);

  return (
    <div className="min-h-screen pb-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Recently Played */}
        {recentSongs.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Recently Played</h2>
              <button
                onClick={() => {
                  player.clearRecentlyPlayed();
                  toast.success('Recently played cleared!');
                }}
                className="text-purple-400 hover:text-purple-300 transition-colors text-sm"
              >
                Clear
              </button>
            </div>
            <div className="space-y-2">
              {recentSongs.map((song) => (
                <SongCard key={`recent-${song.id}`} song={song} showActions={false} playlist={recentSongs} />
              ))}
            </div>
          </section>
        )}

        {/* Next Up Queue */}
        {nextUp.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Next Up</h2>
              <button
                onClick={() => {
                  player.clearQueue();
                  toast.success('Queue cleared');
                }}
                className="text-purple-400 hover:text-purple-300 transition-colors text-sm"
              >
                Clear Queue
              </button>
            </div>
            <div className="space-y-2">
              {nextUp.slice(0, 10).map((song, index) => (
                <div key={`queue-${song.id}-${index}`} className="flex items-center gap-3">
                  <span className="text-gray-500 text-sm w-6">{index + 1}.</span>
                  <div className="flex-1">
                    <SongCard song={song} showActions={false} playlist={nextUp} />
                  </div>
                  <button
                    onClick={() => {
                      player.removeFromQueue(song.id);
                      toast.success('Removed from queue');
                    }}
                    className="text-gray-400 hover:text-red-400 transition-colors text-sm px-2"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Featured Playlists */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Featured Playlists</h2>
            {featuredPlaylists.length > 0 && (
              <button
                onClick={() => navigate('/playlists')}
                className="text-purple-400 hover:text-purple-300 transition-colors"
              >
                See all
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {featuredPlaylists.length > 0 ? (
              featuredPlaylists.map((playlist) => (
                <PlaylistCard key={playlist.id} playlist={playlist} songs={allSongs} />
              ))
            ) : (
              <div className="col-span-full text-center py-8">
                <p className="text-gray-400 mb-4">No featured playlists available</p>
                <p className="text-sm text-gray-500 mb-4">
                  Log in and create playlists to see them here!
                </p>
                <button
                  onClick={() => navigate('/login')}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-white"
                >
                  Log In
                </button>
              </div>
            )}
          </div>
        </section>

        {/* New Releases - Always show section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">New Releases</h2>
            <button
              onClick={() => navigate('/library')}
              className="text-purple-400 hover:text-purple-300 transition-colors"
            >
              See all
            </button>
          </div>
          {newReleases.length > 0 ? (
            <div className="space-y-2">
              {newReleases.map((song) => (
                <SongCard key={song.id} song={song} showActions={true} playlist={newReleases} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-400 mb-4">Loading new releases from iTunes...</p>
              <Spinner size="md" />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Home;
