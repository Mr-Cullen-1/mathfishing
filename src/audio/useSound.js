import { useCallback, useState } from "react";
import { isMuted, setMuted } from "./audioEngine";

export { play, unlockAudio } from "./audioEngine";

/**
 * The mute setting, kept in the audio engine so it survives screen changes and
 * in localStorage so it survives a reload. A classroom should be able to turn
 * the game's sound off once and have it stay off.
 */
export function useMuteSetting() {
  const [muted, setLocal] = useState(isMuted);
  const toggle = useCallback(() => {
    const next = !isMuted();
    setMuted(next);
    setLocal(next);
  }, []);
  return [muted, toggle];
}
