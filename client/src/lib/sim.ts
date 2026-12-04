// Regime-switching geometric Brownian motion, as a small in-browser version of
// the Systemic Risk Engine. Daily steps, three regimes driven by a Markov chain.

export type Regime = 0 | 1 | 2; // 0 bull, 1 sideways, 2 crisis

export const REGIMES = [
  { name: "Bull", mu: 0.0009, sigma: 0.009, color: "#b8963a" },
  { name: "Sideways", mu: 0.0001, sigma: 0.012, color: "#5b8cc7" },
  { name: "Crisis", mu: -0.0022, sigma: 0.03, color: "#d2475f" },
] as const;

/** Seeded PRNG so a given seed always draws the same paths. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(rand: () => number) {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

export interface SimOptions {
  paths: number;
  steps: number;
  seed?: number;
  /** Multiplies every regime's volatility. */
  volMultiplier?: number;
  /** Daily probability of falling into the crisis regime from a calm one. */
  crisisProb?: number;
}

export interface SimResult {
  paths: number;
  steps: number;
  /** Price levels, row-major: path p, step s at [p * (steps + 1) + s]. Starts at 100. */
  prices: Float32Array;
  /** Regime of path p during step s at [p * steps + s]. */
  regimes: Uint8Array;
  /** Terminal simple returns, one per path. */
  terminal: Float32Array;
}

function transitionMatrix(crisisProb: number): number[][] {
  const c = Math.min(Math.max(crisisProb, 0), 0.3);
  return [
    [0.97 - c, 0.03, c],
    [0.04, 0.95 - c, 0.01 + c],
    [0.02, 0.08, 0.9],
  ];
}

export function simulate(opts: SimOptions): SimResult {
  const { paths, steps, seed = 7, volMultiplier = 1, crisisProb = 0.006 } = opts;
  const rand = mulberry32(seed);
  const P = transitionMatrix(crisisProb);
  const prices = new Float32Array(paths * (steps + 1));
  const regimes = new Uint8Array(paths * steps);
  const terminal = new Float32Array(paths);

  for (let p = 0; p < paths; p++) {
    let price = 100;
    let r: Regime = rand() < 0.6 ? 0 : 1;
    prices[p * (steps + 1)] = price;
    for (let s = 0; s < steps; s++) {
      const u = rand();
      const row = P[r];
      r = (u < row[0] ? 0 : u < row[0] + row[1] ? 1 : 2) as Regime;
      const { mu, sigma } = REGIMES[r];
      const sig = sigma * volMultiplier;
      price *= Math.exp(mu - 0.5 * sig * sig + sig * gaussian(rand));
      prices[p * (steps + 1) + s + 1] = price;
      regimes[p * steps + s] = r;
    }
    terminal[p] = price / 100 - 1;
  }
  return { paths, steps, prices, regimes, terminal };
}

/** Historical-simulation VaR and CVaR at the given confidence, as positive loss fractions. */
export function valueAtRisk(returns: Float32Array, confidence = 0.95) {
  const sorted = Array.from(returns).sort((a, b) => a - b);
  const cut = Math.max(1, Math.floor((1 - confidence) * sorted.length));
  const varCut = sorted[cut - 1];
  let tail = 0;
  for (let i = 0; i < cut; i++) tail += sorted[i];
  return { var: -varCut, cvar: -(tail / cut), median: sorted[Math.floor(sorted.length / 2)] };
}

export function regimeShare(sim: SimResult) {
  const counts = [0, 0, 0];
  for (let i = 0; i < sim.regimes.length; i++) counts[sim.regimes[i]]++;
  const total = sim.regimes.length || 1;
  return counts.map((c) => c / total);
}
