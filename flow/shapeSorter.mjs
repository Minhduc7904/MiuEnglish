// Robot for the shape sorter: drag a wrong shape to the box once, then the one that fits.
export default async ({ pickRounds, drag }) => pickRounds('.ss-tile[data-correct]', '.ss-tile[data-wrong]', (sel) => drag(sel, '.ss-box'))
