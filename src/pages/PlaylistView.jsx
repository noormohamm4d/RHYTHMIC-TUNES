import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPlaylist, updatePlaylist, deletePlaylist } from '../services/playlistService';
import { getSongs } from '../services/songService';
import SongCard from '../components/SongCard';
import Spinner from '../components/Spinner';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash } from 'react-icons/fa';

const PlaylistView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState(null);
  const [songs, setSongs] = useState([]);
  const [allSongs, setAllSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', description: '' });

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const playlistRes = await getPlaylist(id);
      const playlistData = playlistRes.data;

      setPlaylist(playlistData);
      setEditForm({
        name: playlistData.name,
        description: playlistData.description || '',
      });

      // Check if playlist has songs array (full objects) or songIds (legacy)
      if (playlistData.songs && playlistData.songs.length > 0) {
        // Use stored song objects (for iTunes songs)
        setSongs(playlistData.songs);
        setAllSongs(playlistData.songs);
      } else if (playlistData.songIds && playlistData.songIds.length > 0) {
        // Try to load from JSON-Server (legacy support)
        try {
          const allSongsRes = await getSongs();
          const playlistSongs = allSongsRes.data.filter((song) =>
            playlistData.songIds.includes(song.id)
          );
          setSongs(playlistSongs);
          setAllSongs(allSongsRes.data);
        } catch (err) {
          console.warn('Could not load songs from JSON-Server for legacy playlist:', err);
          setSongs([]);
          setAllSongs([]);
        }
      } else {
        setSongs([]);
        setAllSongs([]);
      }
    } catch (error) {
      toast.error('Failed to load playlist. Make sure JSON-Server is running.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deletePlaylist(id);
      toast.success('Playlist deleted successfully');
      navigate('/library');
    } catch (error) {
      toast.error('Failed to delete playlist');
      console.error(error);
    }
  };

  const handleUpdate = async () => {
    try {
      await updatePlaylist(id, editForm);
      toast.success('Playlist updated successfully');
      setShowEditModal(false);
      loadData();
    } catch (error) {
      toast.error('Failed to update playlist');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">Playlist not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-2">{playlist.name}</h1>
              <p className="text-gray-400">{playlist.description || 'No description'}</p>
              <p className="text-sm text-gray-500 mt-2">
                {songs.length} {songs.length === 1 ? 'song' : 'songs'}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowEditModal(true)}
                className="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                aria-label="Edit playlist"
              >
                <FaEdit className="text-white" />
              </button>
              <button
                onClick={() => setShowDeleteDialog(true)}
                className="p-3 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                aria-label="Delete playlist"
              >
                <FaTrash className="text-white" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {songs.length > 0 ? (
            songs.map((song) => <SongCard key={song.id} song={song} playlist={songs} />)
          ) : (
            <p className="text-gray-400 text-center py-12">No songs in this playlist</p>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Playlist"
        message="Are you sure you want to delete this playlist? This action cannot be undone."
        confirmText="Delete"
      />

      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Playlist"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
            <input
              type="text"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowEditModal(false)}
              className="px-4 py-2 text-gray-300 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleUpdate}
              className="px-4 py-2 text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PlaylistView;

