import { useNavigate } from 'react-router-dom';
import { usePlayerContext } from '../context/PlayerContext';
import { FaPlay, FaPause, FaStepForward, FaStepBackward, FaRandom, FaRedo, FaVolumeUp } from 'react-icons/fa';
import { IoIosArrowBack } from 'react-icons/io';

const NowPlaying = () => {
  const navigate = useNavigate();
  const player = usePlayerContext();

  if (!player.currentSong) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">No song is currently playing</p>
          <button
            onClick={() => navigate('/library')}
            className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            Browse Library
          </button>
        </div>
      </div>
    );
  }

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = player.duration > 0 ? (player.currentTime / player.duration) * 100 : 0;

  return (
    <div className="min-h-screen pb-32 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 p-2 text-gray-400 hover:text-white transition-colors"
          aria-label="Go back"
        >
          <IoIosArrowBack className="w-6 h-6" />
        </button>

        <div className="max-w-2xl w-full text-center">
          <div className="mb-8">
            <img
              src={player.currentSong.albumArtUrl || 'https://via.placeholder.com/400'}
              alt={player.currentSong.album}
              className="w-full max-w-md mx-auto rounded-lg shadow-2xl"
            />
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">{player.currentSong.title}</h2>
            <p className="text-xl text-gray-400">{player.currentSong.artist}</p>
            <p className="text-sm text-gray-500 mt-1">{player.currentSong.album}</p>
          </div>

          <div className="mb-6">
            <div className="relative">
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden cursor-pointer"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const percent = x / rect.width;
                  const newTime = percent * player.duration;
                  player.seek(newTime);
                }}
              >
                <div
                  className="h-full bg-purple-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <div className="flex justify-between text-sm text-gray-400 mt-2">
              <span>{formatTime(player.currentTime)}</span>
              <span>{formatTime(player.duration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 mb-6">
            <button
              onClick={player.toggleShuffle}
              className={`p-3 rounded-full transition-colors ${
                player.isShuffled
                  ? 'text-purple-500 bg-purple-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
              aria-label="Shuffle"
            >
              <FaRandom className="w-5 h-5" />
            </button>

            <button
              onClick={player.handlePrevious}
              className="p-3 text-gray-400 hover:text-white transition-colors"
              aria-label="Previous song"
            >
              <FaStepBackward className="w-6 h-6" />
            </button>

            <button
              onClick={player.togglePlayPause}
              className="p-6 bg-purple-600 hover:bg-purple-700 rounded-full text-white transition-colors shadow-lg"
              aria-label={player.isPlaying ? 'Pause' : 'Play'}
            >
              {player.isPlaying ? (
                <FaPause className="w-8 h-8" />
              ) : (
                <FaPlay className="w-8 h-8 ml-1" />
              )}
            </button>

            <button
              onClick={player.handleNext}
              className="p-3 text-gray-400 hover:text-white transition-colors"
              aria-label="Next song"
            >
              <FaStepForward className="w-6 h-6" />
            </button>

            <button
              onClick={player.toggleRepeat}
              className={`p-3 rounded-full transition-colors ${
                player.isRepeated
                  ? 'text-purple-500 bg-purple-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
              aria-label="Repeat"
            >
              <FaRedo className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-4">
            <FaVolumeUp className="text-gray-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={player.volume}
              onChange={(e) => player.changeVolume(parseFloat(e.target.value))}
              className="flex-1 max-w-xs"
            />
            <span className="text-sm text-gray-400 w-12 text-right">
              {Math.round(player.volume * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NowPlaying;

