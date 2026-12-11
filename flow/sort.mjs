// Robot for "sort": drag the thing onto a wrong bin once, then onto its own.
export default async ({ pickRounds, drag }) => pickRounds('.sort-bin[data-correct]', '.sort-bin[data-wrong]', (sel) => drag('.sort-item', sel))
