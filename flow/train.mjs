// Robot for "train": drag a wrong thing to the wagon once, then the thing Foxy asked for.
export default async ({ pickRounds, drag }) => pickRounds('.train-item[data-correct]', '.train-item[data-wrong]', (sel) => drag(sel, '.train-stage', 0.5, 0.7))
