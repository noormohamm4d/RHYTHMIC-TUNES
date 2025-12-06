import { useEffect, useState } from 'react';
import { getPlaylists } from '../services/playlistService';
import { updatePlaylist } from '../services/playlistService';
import { toast } from 'react-toastify';
import Spinner from './Spinner';

const AddToPlaylist = ({ song, onPlaylistAdded }) => {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    loadPlaylists();
  }, []);

  const loadPlaylists = async () => {
    try {
      const response = await getPlaylists();
      const userPlaylists = user
        ? response.data.filter((p) => String(p.userId) === String(user.id))
        : response.data;
      setPlaylists(userPlaylists);
    } catch (error) {
      toast.error('Failed to load playlists');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToPlaylist = async (playlist) => {
    try {
      // Check if song already exists in playlist
      const currentSongs = playlist.songs || [];
      const currentSongIds = playlist.songIds || [];
      
      // Check by ID in either songs array or songIds array
      const songExists = currentSongs.some(s => String(s.id) === String(song.id)) || currentSongIds.some(id => String(id) === String(song.id));
      
      if (songExists) {
        toast.info('Song is already in this playlist');
        return;
      }

      // Store both songIds (for backward compatibility) and full song objects
      await updatePlaylist(playlist.id, {
        ...playlist,
        songIds: [...currentSongIds, song.id],
        songs: [...currentSongs, song], // Store full song object
      });
      toast.success(`Added to "${playlist.name}"`);
      if (onPlaylistAdded) {
        onPlaylistAdded();
      }
    } catch (error) {
      toast.error('Failed to add song to playlist');
      console.error(error);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (playlists.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-gray-400">No playlists found. Create one in your profile!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-64 overflow-y-auto">
      {playlists.map((playlist) => (
        <button
          key={playlist.id}
          onClick={() => handleAddToPlaylist(playlist)}
          className="w-full text-left px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
        >
          <h4 className="font-semibold text-white">{playlist.name}</h4>
          <p className="text-sm text-gray-400">{playlist.description || 'No description'}</p>
        </button>
      ))}
    </div>
  );
};

export default AddToPlaylist;

