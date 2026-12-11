// Robot for "feed": drag a wrong food to the animal once, then the food it asked for.
export default async ({ pickRounds, drag }) => pickRounds('.feed-food[data-correct]', '.feed-food[data-wrong]', (sel) => drag(sel, '.feed-stage', 0.5, 0.6))
