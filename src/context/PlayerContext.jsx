import { createContext, useContext, useEffect, useRef } from 'react';
import { usePlayer } from '../hooks/usePlayer';

const PlayerContext = createContext(null);

export const PlayerProvider = ({ children }) => {
  const player = usePlayer();
  const audioElementRef = useRef(null);

  // Initialize audio element once and keep it mounted
  useEffect(() => {
    if (!audioElementRef.current && player.audioRef) {
      const audio = document.createElement('audio');
      audio.preload = 'auto';
      audio.crossOrigin = 'anonymous';
      document.body.appendChild(audio);
      audioElementRef.current = audio;
      player.audioRef.current = audio;

      return () => {
        if (audioElementRef.current) {
          audioElementRef.current.pause();
          audioElementRef.current.src = '';
          document.body.removeChild(audioElementRef.current);
          audioElementRef.current = null;
        }
      };
    }
  }, [player.audioRef]);

  return (
    <PlayerContext.Provider value={player}>
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayerContext = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayerContext must be used within PlayerProvider');
  }
  return context;
};

