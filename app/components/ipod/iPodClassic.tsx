"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import styles from "./ipod.module.css";
import { ClickWheel } from "./ClickWheel";
import { Screen, MenuItem } from "./Screen";
import { Track, useAudioPlayer } from "./audio/useAudioPlayer";

type Route = "menu" | "now-playing";

const ROOT_MENU: MenuItem[] = [
  { id: "now-playing", label: "Now Playing" },
  { id: "music", label: "Music" },
  { id: "settings", label: "Settings" },
  { id: "shuffle-songs", label: "Shuffle Songs" },
  { id: "backlight", label: "Backlight" },
];

const MUSIC_MENU: MenuItem[] = [
  { id: "artists", label: "Artists" },
  { id: "albums", label: "Albums" },
  { id: "songs", label: "Songs" },
  { id: "playlists", label: "Playlists" },
];

const ROTATE_THRESHOLD = 0.25; // radians before index change

export const IpodClassic: React.FC = () => {
  const [route, setRoute] = useState<Route>("menu");
  const [menuStack, setMenuStack] = useState<MenuItem[][]>([ROOT_MENU]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [clock, setClock] = useState<string>(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  const [battery] = useState<number>(82);
  const accumRef = useRef(0);

  const demoTracks: Track[] = [
    { id: "t1", title: "Ambient Dreams", artist: "Aether", url: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_2e0f4b69bb.mp3?filename=future-technology-117502.mp3" },
    { id: "t2", title: "Night Drive", artist: "Neon Runner", url: "https://cdn.pixabay.com/download/audio/2021/09/15/audio_3bf4e01e5a.mp3?filename=neon-gaming-128925.mp3" },
    { id: "t3", title: "Lo-fi Haze", artist: "Study Beats", url: "https://cdn.pixabay.com/download/audio/2022/02/23/audio_d24bcf17d1.mp3?filename=lofi-study-112191.mp3" },
  ];
  const audio = useAudioPlayer(demoTracks);

  useEffect(() => {
    const id = setInterval(() => {
      setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    }, 1000 * 30);
    return () => clearInterval(id);
  }, []);

  const onRotate = useCallback((delta: number) => {
    // Accumulate absolute rotation to step through items
    accumRef.current += delta;
    const currentMenu = menuStack[menuStack.length - 1];
    while (accumRef.current > ROTATE_THRESHOLD) {
      setActiveIndex((i) => (i + 1) % currentMenu.length);
      accumRef.current -= ROTATE_THRESHOLD;
    }
    while (accumRef.current < -ROTATE_THRESHOLD) {
      setActiveIndex((i) => (i - 1 + currentMenu.length) % currentMenu.length);
      accumRef.current += ROTATE_THRESHOLD;
    }
  }, [menuStack]);

  const onMenu = useCallback(() => {
    if (route === "now-playing") {
      setRoute("menu");
      return;
    }
    setMenuStack((stack) => {
      if (stack.length > 1) return stack.slice(0, -1);
      return [ROOT_MENU];
    });
    setActiveIndex(0);
  }, [route]);

  const onNext = useCallback(() => {
    const currentMenu = menuStack[menuStack.length - 1];
    setActiveIndex((i) => (i + 1) % currentMenu.length);
  }, [menuStack]);

  const onPrev = useCallback(() => {
    const currentMenu = menuStack[menuStack.length - 1];
    setActiveIndex((i) => (i - 1 + currentMenu.length) % currentMenu.length);
  }, [menuStack]);

  const onPlayPause = useCallback(() => {
    setRoute("now-playing");
    audio.togglePlayPause();
  }, [audio]);

  const onSelect = useCallback(() => {
    const currentMenu = menuStack[menuStack.length - 1];
    const item = currentMenu[activeIndex];
    if (!item) return;

    if (item.id === "now-playing") {
      setRoute("now-playing");
      return;
    }
    if (item.id === "music") {
      setMenuStack((stack) => [...stack, MUSIC_MENU]);
      setActiveIndex(0);
      return;
    }
    if (item.id === "songs") {
      // Selecting songs starts/resumes playback
      setRoute("now-playing");
      audio.togglePlayPause();
      return;
    }
  }, [activeIndex, menuStack, audio]);

  const currentMenu = menuStack[menuStack.length - 1];
  return (
    <div className={styles.ipod}>
      <Screen
        route={route}
        menuItems={currentMenu}
        activeIndex={activeIndex}
        clock={clock}
        battery={battery}
        nowPlaying={{
          title: audio.currentTrack?.title ?? "",
          artist: audio.currentTrack?.artist ?? "",
          progressPercent: audio.progressPercent,
        }}
      />
      <ClickWheel onRotate={onRotate} onMenu={onMenu} onNext={onNext} onPrev={onPrev} onPlayPause={onPlayPause} onSelect={onSelect} />
    </div>
  );
};

export default IpodClassic;


