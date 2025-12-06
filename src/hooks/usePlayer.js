import { useState, useRef, useEffect, useCallback } from 'react';
import { getRelatedSongs, getTrendingSongs } from '../services/smartQueueService';

// Helper function to get user-specific storage key
const getStorageKey = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user && user.id) {
      return `recentlyPlayed_${user.id}`;
    }
    // If no user, use a default key (for guests)
    return 'recentlyPlayed_guest';
  } catch {
    return 'recentlyPlayed_guest';
  }
};

// Helper functions for localStorage (now user-specific)
const getRecentlyPlayed = () => {
  try {
    const key = getStorageKey();
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveRecentlyPlayed = (songs) => {
  try {
    // Keep only last 50 songs
    const limited = songs.slice(0, 50);
    const key = getStorageKey();
    localStorage.setItem(key, JSON.stringify(limited));
  } catch {
    // Ignore errors
  }
};

const addToRecentlyPlayed = (song) => {
  try {
    let recent = getRecentlyPlayed();
    // Remove if already exists
    recent = recent.filter((s) => String(s.id) !== String(song.id));
    // Add to beginning
    recent.unshift(song);
    // Keep only last 50
    saveRecentlyPlayed(recent);
  } catch {
    // Ignore errors
  }
};

export const usePlayer = () => {
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isRepeated, setIsRepeated] = useState(false);
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [queue, setQueue] = useState([]); // Next up queue
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [smartQueue, setSmartQueue] = useState([]); // Auto-generated related songs
  const [isSmartQueueMode, setIsSmartQueueMode] = useState(false); // Track if we're in smart queue mode

  const audioRef = useRef(null);
  const queueRef = useRef([]); // Keep queue in ref for synchronous access

  // Load recently played on mount
  useEffect(() => {
    setRecentlyPlayed(getRecentlyPlayed());
  }, []);

  const play = useCallback((song, songList = [], skipQueueRegeneration = false) => {
    if (!song || !song.audioUrl) {
      console.warn('Cannot play: song or audioUrl is missing');
      return;
    }

    // If songList is provided and has items, it's an explicit playlist (e.g., user's playlist)
    if (songList.length > 0) {
      setPlaylist(songList);
      const index = songList.findIndex((s) => String(s.id) === String(song.id));
      setCurrentIndex(index >= 0 ? index : 0);
      setIsSmartQueueMode(false); // Explicit playlist mode
    } else {
      // No explicit playlist - use smart queue mode
      setPlaylist([]);
      setCurrentIndex(0);
      setIsSmartQueueMode(true);
      
      // Only generate new smart queue if we're not skipping regeneration
      // (i.e., this is a user-initiated play, not from queue/autoplay)
      if (!skipQueueRegeneration) {
        // Generate smart queue in the background based on the current song
        getRelatedSongs(song, 20).then((relatedSongs) => {
          if (relatedSongs.length > 0) {
            setSmartQueue(relatedSongs);
          }
        }).catch((error) => {
          console.warn('Failed to generate smart queue:', error);
        });
      }
      // If skipQueueRegeneration is true, we're playing from the queue, so don't regenerate
    }
    
    setCurrentSong(song);
    
    // Reset time when starting a new song
    setCurrentTime(0);
    
    // Add to recently played
    if (song) {
      addToRecentlyPlayed(song);
      setRecentlyPlayed(getRecentlyPlayed()); // Refresh state after adding
    }
    
    // Handle audio playback with proper loading
    const playAudio = () => {
      if (!audioRef.current) {
        console.warn('Audio element not ready');
        setIsPlaying(false);
        return;
      }

      const audio = audioRef.current;
      audio.currentTime = 0;
      
      const playPromise = audio.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch((error) => {
            console.error('Error playing audio:', error);
            setIsPlaying(false);
            // Try to resume if paused (browser autoplay policy)
            if (error.name === 'NotAllowedError') {
              console.warn('Autoplay blocked. User interaction required.');
            }
          });
      } else {
        setIsPlaying(true);
      }
    };

    // Wait for audio element to be ready if not available
    if (!audioRef.current) {
      // Retry after a short delay
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.src = song.audioUrl;
          audioRef.current.load();
          const handleCanPlay = () => {
            playAudio();
            audioRef.current?.removeEventListener('canplay', handleCanPlay);
            audioRef.current?.removeEventListener('error', handleError);
          };
          const handleError = () => {
            console.error('Error loading audio:', song.audioUrl);
            setIsPlaying(false);
            audioRef.current?.removeEventListener('canplay', handleCanPlay);
            audioRef.current?.removeEventListener('error', handleError);
          };
          audioRef.current.addEventListener('canplay', handleCanPlay, { once: true });
          audioRef.current.addEventListener('error', handleError, { once: true });
        } else {
          console.error('Audio element still not available');
          setIsPlaying(false);
        }
      }, 100);
      return;
    }

    const audio = audioRef.current;
    
    // Check if src needs to be updated (compare URLs properly)
    const currentSrc = audio.src || '';
    const newSrc = song.audioUrl || '';
    const needsUpdate = !currentSrc || !currentSrc.includes(newSrc.split('?')[0].split('#')[0]);
    
    // If src is different, wait for it to load
    if (needsUpdate) {
      audio.src = song.audioUrl;
      audio.load(); // Force reload
      
      // Wait for audio to be ready
      const handleCanPlay = () => {
        playAudio();
        audio.removeEventListener('canplay', handleCanPlay);
        audio.removeEventListener('error', handleError);
      };
      
      const handleError = () => {
        console.error('Error loading audio:', song.audioUrl);
        setIsPlaying(false);
        audio.removeEventListener('canplay', handleCanPlay);
        audio.removeEventListener('error', handleError);
      };
      
      audio.addEventListener('canplay', handleCanPlay, { once: true });
      audio.addEventListener('error', handleError, { once: true });
    } else {
      // Same src, play immediately
      playAudio();
    }
  }, []);

  // Queue management - defined before handleNext to avoid closure issues
  const playFromQueue = useCallback(() => {
    setQueue((prev) => {
      if (prev.length > 0) {
        const nextSong = prev[0];
        // Skip queue regeneration since we're playing from manual queue
        play(nextSong, [], true);
        return prev.slice(1);
      }
      return prev;
    });
  }, [play]);

  const handleNext = useCallback(() => {
    // Check manual queue first - use ref for synchronous check
    const currentQueue = queueRef.current;
    if (currentQueue.length > 0) {
      const nextSong = currentQueue[0];
      // Update queue state
      setQueue((prev) => {
        queueRef.current = prev.slice(1);
        return prev.slice(1);
      });
      // Use setTimeout to ensure state update completes before playing
      // Skip queue regeneration since we're playing from manual queue
      setTimeout(() => play(nextSong, [], true), 0);
      return; // Early return - queue takes priority
    }
    
    // If no manual queue, check smart queue mode
    if (isSmartQueueMode) {
      setSmartQueue((smartQ) => {
        if (smartQ.length > 0) {
          const nextSong = smartQ[0];
          // Use setTimeout to ensure state update completes before playing
          // Skip queue regeneration since we're playing from smart queue
          setTimeout(() => play(nextSong, [], true), 0);
          return smartQ.slice(1);
        } else {
          // If smart queue is empty, generate trending songs as fallback
          getTrendingSongs(20).then((trending) => {
            if (trending.length > 0) {
              setSmartQueue(trending);
              // Don't skip regeneration for trending songs (new queue)
              setTimeout(() => play(trending[0], [], false), 0);
            }
          });
          return smartQ;
        }
      });
      return;
    }
    
    // If explicit playlist exists, play next from playlist
    if (playlist.length === 0) return;
    let nextIndex;
    if (isShuffled) {
      nextIndex = Math.floor(Math.random() * playlist.length);
    } else {
      nextIndex = (currentIndex + 1) % playlist.length;
    }
    setCurrentIndex(nextIndex);
    // Playlist mode - pass playlist, regeneration not applicable
    setTimeout(() => play(playlist[nextIndex], playlist, false), 0);
  }, [playlist, currentIndex, isShuffled, play, isSmartQueueMode]);

  const handlePrevious = useCallback(() => {
    if (playlist.length === 0) return;
    let prevIndex;
    if (isShuffled) {
      prevIndex = Math.floor(Math.random() * playlist.length);
    } else {
      prevIndex = currentIndex === 0 ? playlist.length - 1 : currentIndex - 1;
    }
    setCurrentIndex(prevIndex);
    play(playlist[prevIndex], playlist);
  }, [playlist, currentIndex, isShuffled, play]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      if (audio.currentTime !== undefined && !isNaN(audio.currentTime)) {
        setCurrentTime(audio.currentTime);
      }
    };
    const updateDuration = () => {
      if (audio.duration !== undefined && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    const handleEnded = () => {
      setIsPlaying(false);
      if (isRepeated) {
        audio.currentTime = 0;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setIsPlaying(true))
            .catch((error) => {
              console.error('Error replaying audio:', error);
              setIsPlaying(false);
            });
        } else {
          setIsPlaying(true);
        }
      } else {
        // Small delay to ensure audio state is reset before playing next
        setTimeout(() => {
          handleNext();
        }, 100);
      }
    };

    // Update time more frequently for smoother display
    const timeInterval = setInterval(updateTime, 100); // Update every 100ms
    
    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('loadeddata', updateDuration);
    audio.addEventListener('durationchange', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      clearInterval(timeInterval);
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('loadeddata', updateDuration);
      audio.removeEventListener('durationchange', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [isRepeated, handleNext, currentSong]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const pause = () => {
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      if (audioRef.current) {
        audioRef.current.play().catch((error) => {
          console.error('Error playing audio:', error);
        });
        setIsPlaying(true);
      }
    }
  };

  const seek = (time) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const toggleShuffle = () => setIsShuffled(!isShuffled);
  const toggleRepeat = () => setIsRepeated(!isRepeated);

  const changeVolume = (newVolume) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  // Keep queueRef in sync with queue state
  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  // Queue management
  const addToQueue = (song) => {
    setQueue((prev) => {
      const newQueue = [...prev, song];
      queueRef.current = newQueue;
      return newQueue;
    });
  };

  const removeFromQueue = (songId) => {
    let removed = false;
    
    // Check if song is in manual queue first
    setQueue((prev) => {
      const isInManualQueue = prev.some(s => String(s.id) === String(songId));
      if (isInManualQueue) {
        removed = true;
        const newQueue = prev.filter((s) => String(s.id) !== String(songId));
        queueRef.current = newQueue;
        return newQueue;
      }
      return prev;
    });
    
    // If not in manual queue, remove from smart queue
    if (!removed) {
      setSmartQueue((prev) => {
        return prev.filter((s) => String(s.id) !== String(songId));
      });
    }
  };

  const clearQueue = () => {
    setQueue([]);
    queueRef.current = [];
    // Also clear smart queue when clearing manual queue
    setSmartQueue([]);
  };

  // Reset player completely (used on logout)
  const resetPlayer = () => {
    // Stop playback
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    // Clear all state
    setCurrentSong(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setPlaylist([]);
    setCurrentIndex(0);
    setQueue([]);
    queueRef.current = [];
    setSmartQueue([]);
    setIsSmartQueueMode(false);
    // Note: We don't clear recentlyPlayed as it's user-specific and stored in localStorage
  };

  // Get next up songs (queue + upcoming in playlist or smart queue)
  const getNextUp = () => {
    const upcoming = [];
    
    // Add manual queue first
    upcoming.push(...queue);
    
    // Add upcoming songs from playlist (if explicit playlist) or smart queue
    if (isSmartQueueMode) {
      // In smart queue mode, show smart queue
      upcoming.push(...smartQueue);
    } else if (playlist.length > 0) {
      // In explicit playlist mode, show remaining playlist songs
      // currentIndex can be 0 or higher, so we check if there are songs after current
      if (currentIndex >= 0 && currentIndex < playlist.length - 1) {
        const remaining = playlist.slice(currentIndex + 1);
        upcoming.push(...remaining);
      } else if (currentIndex < 0 && playlist.length > 0) {
        // If currentIndex is invalid but playlist exists, show all playlist songs
        upcoming.push(...playlist);
      }
    }
    
    return upcoming;
  };

  // Clear recently played from localStorage and state (user-specific)
  const clearRecentlyPlayed = () => {
    const key = getStorageKey();
    localStorage.removeItem(key);
    setRecentlyPlayed([]);
  };

  return {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isShuffled,
    isRepeated,
    playlist,
    queue,
    smartQueue,
    isSmartQueueMode,
    recentlyPlayed,
    audioRef,
    play,
    pause,
    togglePlayPause,
    seek,
    handleNext,
    handlePrevious,
    toggleShuffle,
    toggleRepeat,
    changeVolume,
    addToQueue,
    removeFromQueue,
    clearQueue,
    playFromQueue,
    getNextUp,
    resetPlayer,
    refreshRecentlyPlayed: () => setRecentlyPlayed(getRecentlyPlayed()),
    clearRecentlyPlayed,
  };
};
