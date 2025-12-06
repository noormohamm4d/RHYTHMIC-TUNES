import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPlaylists } from '../services/playlistService';
import { getSongs } from '../services/songService';
import PlaylistCard from '../components/PlaylistCard';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import { createPlaylist } from '../services/playlistService';
import { toast } from 'react-toastify';
import { FaPlus } from 'react-icons/fa';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylist, setNewPlaylist] = useState({ name: '', description: '' });

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || 'null');
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(userData);
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [playlistsRes, songsRes] = await Promise.all([
        getPlaylists(),
        getSongs(),
      ]);

      const userData = JSON.parse(localStorage.getItem('user') || 'null');
      const userPlaylists = playlistsRes.data.filter(
        (p) => p.userId === userData?.id
      );
      setPlaylists(userPlaylists);
      setSongs(songsRes.data);
    } catch (error) {
      toast.error('Failed to load profile data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlaylist = async () => {
    if (!newPlaylist.name.trim()) {
      toast.error('Please enter a playlist name');
      return;
    }

    try {
      const userData = JSON.parse(localStorage.getItem('user') || 'null');
      await createPlaylist({
        ...newPlaylist,
        userId: userData.id,
        songIds: [],
      });
      toast.success('Playlist created successfully!');
      setShowCreateModal(false);
      setNewPlaylist({ name: '', description: '' });
      loadData();
    } catch (error) {
      toast.error('Failed to create playlist');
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

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen pb-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Profile</h1>
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-1">{user.name}</h2>
            <p className="text-gray-400">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">My Playlists</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            <FaPlus />
            <span>Create Playlist</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {playlists.length > 0 ? (
            playlists.map((playlist) => (
              <PlaylistCard
                key={playlist.id}
                playlist={playlist}
                songs={songs}
                onEdit={(playlist) => navigate(`/playlist/${playlist.id}`)}
                onDelete={() => {}}
              />
            ))
          ) : (
            <p className="text-gray-400 col-span-full text-center py-8">
              No playlists yet. Create one to get started!
            </p>
          )}
        </div>
      </div>

      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setNewPlaylist({ name: '', description: '' });
        }}
        title="Create Playlist"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
            <input
              type="text"
              value={newPlaylist.name}
              onChange={(e) => setNewPlaylist({ ...newPlaylist, name: e.target.value })}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="My Playlist"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
            <textarea
              value={newPlaylist.description}
              onChange={(e) => setNewPlaylist({ ...newPlaylist, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Playlist description..."
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setShowCreateModal(false);
                setNewPlaylist({ name: '', description: '' });
              }}
              className="px-4 py-2 text-gray-300 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreatePlaylist}
              className="px-4 py-2 text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Create
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Profile;

