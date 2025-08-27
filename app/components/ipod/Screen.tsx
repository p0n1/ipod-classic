"use client";

import React from "react";
import styles from "./ipod.module.css";

export type MenuItem = {
  id: string;
  label: string;
};

type ScreenProps = {
  route: "menu" | "now-playing";
  menuItems: MenuItem[];
  activeIndex: number;
  clock: string;
  battery: number; // 0..100
  nowPlaying?: {
    title: string;
    artist: string;
    progressPercent: number;
  };
};

export const Screen: React.FC<ScreenProps> = ({ route, menuItems, activeIndex, clock, battery, nowPlaying }) => {
  return (
    <div className={styles.screen}>
      <div className={styles.statusBar}>
        <div>iPod</div>
        <div>{clock}</div>
        <div>{Math.round(battery)}%</div>
      </div>
      <div className={styles.screenBody}>
        {route === "menu" ? (
          <ul className={styles.menuList}>
            {menuItems.map((item, idx) => (
              <li key={item.id} className={`${styles.menuItem} ${idx === activeIndex ? styles.menuItemActive : ""}`}>
                <span>{item.label}</span>
                {idx === activeIndex ? <span>▶</span> : <span />}
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.nowPlaying}>
            <div className={styles.trackMeta}>
              <div style={{ fontWeight: 600 }}>Now Playing</div>
              <div style={{ opacity: 0.85, fontSize: 13 }}>
                {nowPlaying?.artist ?? "Sample Artist"} — {nowPlaying?.title ?? "Sample Track"}
              </div>
            </div>
            <div className={styles.artwork}>
              <div className={styles.artworkBox} />
            </div>
            <div className={styles.progressBarWrapper}>
              <div className={styles.progressTrack}>
                <div className={styles.progressFill} style={{ width: `${Math.max(0, Math.min(100, nowPlaying?.progressPercent ?? 0))}%` }} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Screen;


