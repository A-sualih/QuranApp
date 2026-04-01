import { Audio } from 'expo-av';
import { useState, useEffect, useRef } from 'react';

export const useAudioPlayer = (ayahs: any[], onAyahChange: (index: number) => void) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  const playAyah = async (index: number) => {
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: ayahs[index].audio },
        { shouldPlay: true }
      );
      soundRef.current = sound;
      setCurrentIndex(index);
      setIsPlaying(true);
      onAyahChange(index);

      sound.setOnPlaybackStatusUpdate(async (status) => {
        if (status.isLoaded && status.didJustFinish) {
          if (index < ayahs.length - 1) {
            playAyah(index + 1);
          } else {
            setIsPlaying(false);
            setCurrentIndex(-1);
          }
        }
      });
    } catch (error) {
      console.error('Playback Error', error);
    }
  };

  const togglePlayback = async () => {
    if (soundRef.current) {
      if (isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
      }
      setIsPlaying(!isPlaying);
    } else if (ayahs.length > 0) {
      playAyah(0);
    }
  };

  return { isPlaying, currentIndex, playAyah, togglePlayback };
};
