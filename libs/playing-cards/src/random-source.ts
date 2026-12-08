/** Returns a number in [0, 1), like `Math.random`. Injectable so that games can be reproduced. */
export type RandomSource = () => number;
