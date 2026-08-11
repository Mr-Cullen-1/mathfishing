export const rewardForCorrectAnswer = ({ mode, nextCombo }) => {
  const comboCoins = nextCombo === 3 ? 1 : nextCombo === 5 ? 3 : nextCombo === 10 ? 5 : 0;
  return {
    points: mode === "hard" ? 10 : 5,
    coins: mode === "hard" ? comboCoins * 2 : comboCoins,
  };
};

export const specialFishReward = (mode, kind) => {
  if (kind === "coin") return mode === "hard" ? 2 : 1;
  if (kind === "gold") return mode === "hard" ? 20 : 10;
  return 0;
};
