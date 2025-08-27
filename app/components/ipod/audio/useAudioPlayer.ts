"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type Track = {
  id: string;
  title: string;
  artist: string;
  url: string;
};

export function useAudioPlayer(initialPlaylist: Track[]) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playlist] = useState<Track[]>(initialPlaylist);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progressSeconds, setProgressSeconds] = useState<number>(0);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);

  const currentTrack = useMemo(() => playlist[currentIndex], [playlist, currentIndex]);

  // Initialize audio element
  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    const handleTimeUpdate = () => {
      setProgressSeconds(audio.currentTime || 0);
      setDurationSeconds(audio.duration || 0);
    };
    const handleEnded = () => {
      playNext();
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.pause();
      audio.src = "";
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAndPlayIndex = useCallback(async (index: number) => {
    setCurrentIndex(index);
    const track = playlist[index];
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.src !== track.url) {
      audio.src = track.url;
    }
    try {
      await audio.play();
      setIsPlaying(true);
    } catch (e) {
      // Autoplay may be blocked
      setIsPlaying(false);
    }
  }, [playlist]);

  const togglePlayPause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.src) {
      await loadAndPlayIndex(currentIndex);
      return;
    }
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentIndex, loadAndPlayIndex]);

  const playNext = useCallback(() => {
    const nextIndex = (currentIndex + 1) % playlist.length;
    loadAndPlayIndex(nextIndex);
  }, [currentIndex, playlist.length, loadAndPlayIndex]);

  const playPrev = useCallback(() => {
    const prevIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    loadAndPlayIndex(prevIndex);
  }, [currentIndex, playlist.length, loadAndPlayIndex]);

  return {
    playlist,
    currentIndex,
    currentTrack,
    isPlaying,
    progressSeconds,
    durationSeconds,
    progressPercent: durationSeconds > 0 ? (progressSeconds / durationSeconds) * 100 : 0,
    togglePlayPause,
    playNext,
    playPrev,
    playIndex: loadAndPlayIndex,
  } as const;
}


