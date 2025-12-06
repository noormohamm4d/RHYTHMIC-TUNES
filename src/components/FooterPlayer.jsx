import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { FaPlay, FaPause, FaStepForward, FaStepBackward, FaPlus } from 'react-icons/fa';
import { usePlayerContext } from '../context/PlayerContext';
import AddToPlaylist from './AddToPlaylist';
import Modal from './Modal';

const FooterPlayer = () => {
  const navigate = useNavigate();
  const player = usePlayerContext();
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  if (!player.currentSong) return null;

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = player.duration > 0 ? (player.currentTime / player.duration) * 100 : 0;

  return (
    <>
      <div
        className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-800 z-30"
        onClick={() => navigate('/now-playing')}
      >
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            <img
              src={player.currentSong.albumArtUrl || 'https://via.placeholder.com/56'}
              alt={player.currentSong.title}
              className="w-14 h-14 rounded-lg object-cover flex-shrink-0 cursor-pointer"
            />

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    player.handlePrevious();
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                  aria-label="Previous song"
                >
                  <FaStepBackward />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    player.togglePlayPause();
                  }}
                  className="text-white hover:text-purple-400 transition-colors"
                  aria-label={player.isPlaying ? 'Pause' : 'Play'}
                >
                  {player.isPlaying ? <FaPause className="w-5 h-5" /> : <FaPlay className="w-5 h-5" />}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    player.handleNext();
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                  aria-label="Next song"
                >
                  <FaStepForward />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPlaylistModal(true);
                  }}
                  className="text-gray-400 hover:text-purple-400 transition-colors ml-2"
                  aria-label="Add to playlist"
                  title="Add to Playlist"
                >
                  <FaPlus className="w-4 h-4" />
                </button>
              </div>
              <div className="relative">
                <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="hidden md:block flex-1 min-w-0 text-right">
              <h4 className="font-semibold text-white truncate">{player.currentSong.title}</h4>
              <p className="text-sm text-gray-400 truncate">{player.currentSong.artist}</p>
            </div>

            <div className="hidden md:flex items-center gap-2 text-sm text-gray-400">
              <span>{formatTime(player.currentTime)}</span>
              <span>/</span>
              <span>{formatTime(player.duration)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Add to Playlist Modal */}
      <Modal
        isOpen={showPlaylistModal}
        onClose={() => setShowPlaylistModal(false)}
        title="Add to Playlist"
      >
        <AddToPlaylist 
          song={player.currentSong}
          onPlaylistAdded={() => setShowPlaylistModal(false)}
        />
      </Modal>
    </>
  );
};

export default FooterPlayer;

