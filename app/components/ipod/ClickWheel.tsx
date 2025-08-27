"use client";

import React, { useCallback, useEffect, useRef } from "react";
import styles from "./ipod.module.css";

type ClickWheelProps = {
  onRotate?: (delta: number) => void;
  onMenu?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  onPlayPause?: () => void;
  onSelect?: () => void;
};

export const ClickWheel: React.FC<ClickWheelProps> = ({
  onRotate,
  onMenu,
  onNext,
  onPrev,
  onPlayPause,
  onSelect,
}) => {
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const lastAngleRef = useRef<number | null>(null);

  const getAngleFromEvent = useCallback((clientX: number, clientY: number) => {
    const element = wheelRef.current;
    if (!element) return 0;
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const angle = Math.atan2(dy, dx); // -PI to PI
    return angle;
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    lastAngleRef.current = getAngleFromEvent(e.clientX, e.clientY);
  }, [getAngleFromEvent]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDraggingRef.current) return;
      const angle = getAngleFromEvent(e.clientX, e.clientY);
      const last = lastAngleRef.current;
      if (last == null) {
        lastAngleRef.current = angle;
        return;
      }
      let delta = angle - last;
      // Normalize wrap-around at -PI/PI
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      lastAngleRef.current = angle;
      if (onRotate) onRotate(delta);
    },
    [getAngleFromEvent, onRotate]
  );

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    try {
      (e.target as Element).releasePointerCapture(e.pointerId);
    } catch {}
    isDraggingRef.current = false;
    lastAngleRef.current = null;
  }, []);

  // Keyboard support for accessibility/testing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") {
        if (onMenu) onMenu();
      }
      if (e.key === "ArrowRight") {
        if (onNext) onNext();
      }
      if (e.key === "ArrowLeft") {
        if (onPrev) onPrev();
      }
      if (e.key === "ArrowDown") {
        if (onPlayPause) onPlayPause();
      }
      if (e.key === "Enter") {
        if (onSelect) onSelect();
      }
      if (e.key === " ") {
        if (onPlayPause) onPlayPause();
      }
      if (e.key === "Tab") {
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onMenu, onNext, onPrev, onPlayPause, onSelect]);

  return (
    <div className={styles.wheel} ref={wheelRef} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}>
      <div className={styles.wheelRing} />
      <div className={`${styles.wheelLabel} ${styles.labelTop}`}>MENU</div>
      <div className={`${styles.wheelLabel} ${styles.labelRight}`}>▶▶|</div>
      <div className={`${styles.wheelLabel} ${styles.labelBottom}`}>⏯</div>
      <div className={`${styles.wheelLabel} ${styles.labelLeft}`}>|◀◀</div>

      <button aria-label="Menu" className={`${styles.hit} ${styles.hitTop}`} onClick={onMenu} />
      <button aria-label="Next" className={`${styles.hit} ${styles.hitRight}`} onClick={onNext} />
      <button aria-label="Previous" className={`${styles.hit} ${styles.hitLeft}`} onClick={onPrev} />
      <button aria-label="Play/Pause" className={`${styles.hit} ${styles.hitBottom}`} onClick={onPlayPause} />
      <button aria-label="Select" className={styles.hitCenter} onClick={onSelect}>
        <span className={styles.srOnly}>Select</span>
      </button>

      <div className={styles.wheelCenter} />
    </div>
  );
};

export default ClickWheel;


