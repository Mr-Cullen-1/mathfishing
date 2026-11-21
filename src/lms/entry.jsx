import MathFishing, { GAME_ID, GAME_VERSION } from "../MathFishing.jsx";

// Helper metadata for the LMS; the server validates it separately.
export const mathFishingManifest = {
  contractVersion: 1,
  gameId: GAME_ID,
  version: GAME_VERSION,
  runtime: "react-19",
  requiredCapabilities: ["resize-observer"],
  roundSeconds: 60,
};

export default MathFishing;
