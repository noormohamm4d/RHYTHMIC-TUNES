import { useNavigate } from 'react-router-dom';
import { FaPlay, FaTrash, FaEdit } from 'react-icons/fa';
import { usePlayerContext } from '../context/PlayerContext';

const PlaylistCard = ({ playlist, songs = [], onEdit, onDelete }) => {
  const navigate = useNavigate();
  const player = usePlayerContext();

  // Prioritize playlist.songs (full objects) if available, otherwise use provided songs array with songIds
  const playlistSongs = playlist.songs && playlist.songs.length > 0
    ? playlist.songs
    : songs.filter((song) => playlist.songIds?.includes(song.id));

  const handlePlay = (e) => {
    e.stopPropagation();
    if (playlistSongs.length > 0) {
      player.play(playlistSongs[0], playlistSongs);
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    if (onEdit) onEdit(playlist);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) onDelete(playlist);
  };

  return (
    <div
      onClick={() => navigate(`/playlist/${playlist.id}`)}
      className="bg-gray-800/50 hover:bg-gray-800 rounded-lg p-4 transition-all duration-200 cursor-pointer group"
    >
      <div className="flex items-center gap-4">
        <div className="relative flex-shrink-0">
          {playlistSongs.length > 0 && playlistSongs[0].albumArtUrl ? (
            <img
              src={playlistSongs[0].albumArtUrl}
              alt={playlist.name}
              className="w-20 h-20 rounded-lg object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <span className="text-2xl">🎵</span>
            </div>
          )}
          <button
            onClick={handlePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"
            aria-label="Play playlist"
          >
            <FaPlay className="text-white text-xl" />
          </button>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">{playlist.name}</h3>
          <p className="text-sm text-gray-400 truncate">{playlist.description || 'No description'}</p>
          <p className="text-xs text-gray-500 mt-1">
            {playlistSongs.length} {playlistSongs.length === 1 ? 'song' : 'songs'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onEdit && (
            <button
              onClick={handleEdit}
              className="p-2 text-gray-400 hover:text-white transition-colors"
              aria-label="Edit playlist"
            >
              <FaEdit />
            </button>
          )}
          {onDelete && (
            <button
              onClick={handleDelete}
              className="p-2 text-gray-400 hover:text-red-400 transition-colors"
              aria-label="Delete playlist"
            >
              <FaTrash />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlaylistCard;

