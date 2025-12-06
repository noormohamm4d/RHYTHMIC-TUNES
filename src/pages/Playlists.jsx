import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPlaylists, createPlaylist, deletePlaylist } from '../services/playlistService';
import PlaylistCard from '../components/PlaylistCard';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { FaPlus } from 'react-icons/fa';

const Playlists = () => {
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    loadPlaylists();
  }, []);

  const loadPlaylists = async () => {
    try {
      setLoading(true);
      const response = await getPlaylists();
      // Show all playlists, or filter by user if logged in
      const allPlaylists = response.data || [];
      const userPlaylists = user
        ? allPlaylists.filter((p) => String(p.userId) === String(user.id))
        : allPlaylists;
      setPlaylists(userPlaylists);
    } catch (error) {
      console.warn('Failed to load playlists (JSON-Server may not be running):', error);
      toast.error('Failed to load playlists. Make sure JSON-Server is running.');
      setPlaylists([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlaylist = async () => {
    if (!formData.name.trim()) {
      toast.error('Please enter a playlist name');
      return;
    }

    if (!user) {
      toast.error('You must be logged in to create playlists');
      navigate('/login');
      return;
    }

    try {
      const newPlaylist = {
        name: formData.name,
        description: formData.description,
        userId: user.id,
        songIds: [],
        songs: [], // Initialize with empty songs array for full song objects
        createdAt: new Date().toISOString(),
      };

      const response = await createPlaylist(newPlaylist);
      setPlaylists([...playlists, response.data]);
      toast.success('Playlist created successfully!');
      setFormData({ name: '', description: '' });
      setShowCreateModal(false);
    } catch (error) {
      toast.error('Failed to create playlist');
      console.error(error);
    }
  };

  const handleDeletePlaylist = async (playlistId) => {
    if (window.confirm('Are you sure you want to delete this playlist?')) {
      try {
        await deletePlaylist(playlistId);
        setPlaylists(playlists.filter((p) => p.id !== playlistId));
        toast.success('Playlist deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete playlist');
        console.error(error);
      }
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
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Your Playlists</h1>
            <p className="text-gray-400">Create and manage your music playlists</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors font-semibold text-white"
          >
            <FaPlus /> Create Playlist
          </button>
        </div>

        {/* Playlists Grid */}
        {playlists.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {playlists.map((playlist) => (
              <div key={playlist.id} className="relative">
                <PlaylistCard playlist={playlist} songs={[]} />
                <button
                  onClick={() => handleDeletePlaylist(playlist.id)}
                  className="absolute top-2 right-2 px-3 py-1 bg-red-600 hover:bg-red-700 rounded-lg text-sm text-white transition-colors opacity-0 hover:opacity-100"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-400 text-xl mb-4">
              {user ? "You haven't created any playlists yet." : 'Please log in to create playlists'}
            </p>
            <button
              onClick={() => {
                if (!user) {
                  navigate('/login');
                } else {
                  setShowCreateModal(true);
                }
              }}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-white"
            >
              {user ? 'Create Your First Playlist' : 'Log In'}
            </button>
          </div>
        )}
      </div>

      {/* Create Playlist Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setFormData({ name: '', description: '' });
        }}
        title="Create New Playlist"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Playlist Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter playlist name"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter playlist description (optional)"
              rows="3"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleCreatePlaylist}
              className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-white font-semibold"
            >
              Create
            </button>
            <button
              onClick={() => {
                setShowCreateModal(false);
                setFormData({ name: '', description: '' });
              }}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-white font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Playlists;
