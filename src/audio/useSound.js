import { useCallback, useState } from "react";
import { isMuted, setMuted } from "./audioEngine";

export { play, unlockAudio, disposeAudio } from "./audioEngine";

/**
 * The mute setting, kept in the audio engine so it survives screen changes
 * within one session (intro, round, result).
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
