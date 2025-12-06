import { useState } from 'react';
import { FaPlay, FaPause, FaEllipsisV, FaList, FaPlus } from 'react-icons/fa';
import { usePlayerContext } from '../context/PlayerContext';
import Modal from './Modal';
import AddToPlaylist from './AddToPlaylist';
import { toast } from 'react-toastify';

const SongCard = ({ song, onEdit, onDelete, showActions = true, playlist = [] }) => {
  const player = usePlayerContext();
  const [showMenu, setShowMenu] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  const isCurrentlyPlaying = player.currentSong?.id === song.id && player.isPlaying;

  const handlePlay = (e) => {
    // Only stop propagation for menu buttons, not for the card itself
    if (e.target.closest('button') && !e.target.closest('button[aria-label="More options"]')) {
      e.stopPropagation();
    }
    
    if (isCurrentlyPlaying) {
      player.pause();
    } else {
      // If playlist is provided, use it (for user playlists)
      // If not provided, smart queue will be used automatically
      if (playlist && playlist.length > 0) {
        player.play(song, playlist);
      } else {
        // No playlist - smart queue will handle next songs
        player.play(song);
      }
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <div 
        className="group bg-gray-800/50 hover:bg-gray-800 rounded-lg p-4 transition-all duration-200 cursor-pointer"
        onClick={handlePlay}
      >
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <img
              src={song.albumArtUrl || 'https://via.placeholder.com/80'}
              alt={song.album}
              className="w-16 h-16 rounded-lg object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg pointer-events-none">
              {isCurrentlyPlaying ? (
                <FaPause className="text-white text-xl" />
              ) : (
                <FaPlay className="text-white text-xl" />
              )}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-white truncate">{song.title}</h3>
            <p className="text-sm text-gray-400 truncate">{song.artist}</p>
            <p className="text-xs text-gray-500 truncate">{song.album}</p>
            {song.audioUrl && song.audioUrl.includes('itunes.apple.com') && (
              <p className="text-xs text-purple-400 mt-1">30-sec preview</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">{formatDuration(song.duration)}</span>
            {showActions && (
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(!showMenu);
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                  aria-label="More options"
                >
                  <FaEllipsisV />
                </button>
                {showMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-10">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        player.addToQueue(song);
                        toast.success('Added to queue');
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2"
                    >
                      <FaList className="w-3 h-3" />
                      Add to Queue
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPlaylistModal(true);
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2"
                    >
                      <FaPlus className="w-3 h-3" />
                      Add to Playlist
                    </button>
                    {onEdit && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(song);
                          setShowMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                      >
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(song);
                          setShowMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 transition-colors"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showPlaylistModal && (
        <Modal
          isOpen={showPlaylistModal}
          onClose={() => setShowPlaylistModal(false)}
          title="Add to Playlist"
        >
          <AddToPlaylist song={song} />
        </Modal>
      )}

      {showMenu && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowMenu(false)}
        />
      )}
    </>
  );
};

export default SongCard;

