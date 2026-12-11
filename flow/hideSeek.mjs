// Robot for in / on / under: drag the toy to a wrong spot once, then to the spot Foxy named.
export default async ({ pickRounds, drag }) => pickRounds('.hs-spot[data-correct]', '.hs-spot[data-wrong]', (sel) => drag('.hs-toy', sel))
