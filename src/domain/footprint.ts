/**
 * Energy used to move a web page over the network and show it, after the Sustainable Web Design Model, version 4
 * (the constants co2.js uses). Each gigabyte transferred costs energy to run, and a share of the energy that built,
 * the data centres, the networks and the visitor's device.
 * https://sustainablewebdesign.org/estimating-digital-emissions/
 */
export const SWD_V4 = {
  operational: { dataCentre: 0.055, network: 0.059, device: 0.08 },
  embodied: { dataCentre: 0.012, network: 0.013, device: 0.081 },
  /** World average grid intensity, g CO₂e per kWh. */
  gridIntensity: 494,
} as const;

/** kWh per gigabyte, everything included: 0.3. */
export const KWH_PER_GB =
  SWD_V4.operational.dataCentre + SWD_V4.operational.network + SWD_V4.operational.device + SWD_V4.embodied.dataCentre + SWD_V4.embodied.network + SWD_V4.embodied.device;

const BYTES_PER_GB = 1e9;
/** A comparison people can picture: a 10 W LED bulb. */
const BULB_WATTS = 10;

export interface Footprint {
  bytes: number;
  /** Watt-hours. */
  wh: number;
  /** Milligrams of CO₂e at the world average grid. */
  mgCo2: number;
  /** Seconds a 10 W LED bulb would run on the same energy. */
  bulbSeconds: number;
}

export function footprint(bytes: number): Footprint {
  const wh = (bytes / BYTES_PER_GB) * KWH_PER_GB * 1000;
  return {
    bytes,
    wh,
    mgCo2: (wh / 1000) * SWD_V4.gridIntensity * 1000,
    bulbSeconds: (wh / BULB_WATTS) * 3600,
  };
}

/** Fills a sentence like "moved {kb} kB, about {wh} Wh" with a footprint, using the page's language for numbers. */
export function describeFootprint(template: string, f: Footprint, lang: string): string {
  const n = (value: number, digits: number) => new Intl.NumberFormat(lang, { maximumSignificantDigits: digits }).format(value);
  const values: Record<string, string> = {
    kb: n(f.bytes / 1000, f.bytes < 10_000 ? 2 : 3),
    wh: n(f.wh, 2),
    mg: n(f.mgCo2, 2),
    sec: n(Math.max(1, Math.round(f.bulbSeconds)), 3),
  };
  return template.replace(/\{(\w+)\}/g, (all, key: string) => values[key] ?? all);
}
