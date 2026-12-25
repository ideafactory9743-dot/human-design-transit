import * as Astronomy from 'astronomy-engine';
import {
  DEGREES_PER_GATE,
  DEGREES_PER_LINE,
  MANDALA_GATE_ORDER,
  MANDALA_START_DEGREE,
  ZODIAC_SIGNS_KO,
} from '../data/hdStructure';
import type { PlanetActivation, PlanetKey } from '../types/hd';

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function signedAngleDiff(a: number, b: number): number {
  return normalizeDeg(a - b + 180) - 180;
}

export function longitudeToZodiac(lon: number): { sign: string; degree: number } {
  const n = normalizeDeg(lon);
  const idx = Math.floor(n / 30);
  return {
    sign: ZODIAC_SIGNS_KO[idx],
    degree: n - idx * 30,
  };
}

export function longitudeToGateLineColor(lon: number): {
  gate: number;
  line: number;
  color: number;
} {
  const offset = normalizeDeg(lon - MANDALA_START_DEGREE);
  const gateIndex = Math.min(63, Math.floor(offset / DEGREES_PER_GATE));
  const gate = MANDALA_GATE_ORDER[gateIndex];
  const remInGate = offset - gateIndex * DEGREES_PER_GATE;
  const line = Math.min(6, Math.floor(remInGate / DEGREES_PER_LINE) + 1);
  const remInLine = remInGate - (line - 1) * DEGREES_PER_LINE;
  const color = Math.min(6, Math.floor(remInLine / (DEGREES_PER_LINE / 6)) + 1);
  return { gate, line, color };
}

export function getSunLongitude(utcDate: Date): number {
  const time = Astronomy.MakeTime(utcDate);
  return normalizeDeg(Astronomy.SunPosition(time).elon);
}

/**
 * Computes the Osculating True Ascending Lunar Node longitude in the
 * True Ecliptic of Date (ECT) frame, using a fixed rotation matrix at `time`
 * so precession/nutation derivatives do not pollute the Moon velocity vector.
 */
export function getTrueNorthNodeLongitude(time: Astronomy.AstroTime, rot: Astronomy.RotationMatrix): number {
  const dt = 1 / 1440; // 1 minute in days
  const r = Astronomy.RotateVector(rot, Astronomy.GeoMoon(time));
  const rMinus = Astronomy.RotateVector(rot, Astronomy.GeoMoon(time.AddDays(-dt)));
  const rPlus = Astronomy.RotateVector(rot, Astronomy.GeoMoon(time.AddDays(dt)));

  const vx = (rPlus.x - rMinus.x) / (2 * dt);
  const vy = (rPlus.y - rMinus.y) / (2 * dt);
  const vz = (rPlus.z - rMinus.z) / (2 * dt);

  // Angular momentum vector h = r x v
  const hx = r.y * vz - r.z * vy;
  const hy = r.z * vx - r.x * vz;

  // Ascending node line n = k x h = (-hy, hx, 0)
  return normalizeDeg((Math.atan2(hx, -hy) * 180) / Math.PI);
}

function getBodyEctLongitude(
  body: Astronomy.Body,
  time: Astronomy.AstroTime,
  rot: Astronomy.RotationMatrix
): number {
  const eqj = Astronomy.GeoVector(body, time, true);
  const ect = Astronomy.RotateVector(rot, eqj);
  return normalizeDeg((Math.atan2(ect.y, ect.x) * 180) / Math.PI);
}

const PLANET_BODY_MAP: { key: PlanetKey; body: Astronomy.Body }[] = [
  { key: 'Mercury', body: Astronomy.Body.Mercury },
  { key: 'Venus', body: Astronomy.Body.Venus },
  { key: 'Mars', body: Astronomy.Body.Mars },
  { key: 'Jupiter', body: Astronomy.Body.Jupiter },
  { key: 'Saturn', body: Astronomy.Body.Saturn },
  { key: 'Uranus', body: Astronomy.Body.Uranus },
  { key: 'Neptune', body: Astronomy.Body.Neptune },
  { key: 'Pluto', body: Astronomy.Body.Pluto },
];

export function calculateActivations(
  utcDate: Date,
  source: 'personality' | 'design' | 'transit'
): PlanetActivation[] {
  const time = Astronomy.MakeTime(utcDate);
  const rot = Astronomy.Rotation_EQJ_ECT(time);

  const sunLon = normalizeDeg(Astronomy.SunPosition(time).elon);
  const earthLon = normalizeDeg(sunLon + 180);
  const moonLon = normalizeDeg(Astronomy.EclipticGeoMoon(time).lon);

  const northNodeLon = getTrueNorthNodeLongitude(time, rot);
  const southNodeLon = normalizeDeg(northNodeLon + 180);

  // Node retrograde check with short delta using fixed rotation
  const timeMinusNode = time.AddDays(-0.1);
  const timePlusNode = time.AddDays(0.1);
  const nodeMinus = getTrueNorthNodeLongitude(timeMinusNode, rot);
  const nodePlus = getTrueNorthNodeLongitude(timePlusNode, rot);
  const nodeRetro = signedAngleDiff(nodePlus, nodeMinus) < 0;

  const makeAct = (planet: PlanetKey, lon: number, isRetrograde: boolean): PlanetActivation => {
    const zodiac = longitudeToZodiac(lon);
    const hd = longitudeToGateLineColor(lon);
    return {
      planet,
      source,
      longitude: lon,
      zodiacSign: zodiac.sign,
      zodiacDegree: zodiac.degree,
      gate: hd.gate,
      line: hd.line,
      color: hd.color,
      isRetrograde,
    };
  };

  const results: PlanetActivation[] = [
    makeAct('Sun', sunLon, false),
    makeAct('Earth', earthLon, false),
    makeAct('Moon', moonLon, false),
    makeAct('NorthNode', northNodeLon, nodeRetro),
    makeAct('SouthNode', southNodeLon, nodeRetro),
  ];

  const tMinus = time.AddDays(-0.05);
  const tPlus = time.AddDays(0.05);

  for (const { key, body } of PLANET_BODY_MAP) {
    const lon = getBodyEctLongitude(body, time, rot);
    const lonMinus = getBodyEctLongitude(body, tMinus, rot);
    const lonPlus = getBodyEctLongitude(body, tPlus, rot);
    const isRetrograde = signedAngleDiff(lonPlus, lonMinus) < 0;
    results.push(makeAct(key, lon, isRetrograde));
  }

  return results;
}

/**
 * Finds the exact UTC timestamp when the Sun was 88° ecliptic longitude
 * prior to the birth Sun longitude (the Human Design "Design" / unconscious moment).
 */
export function findDesignDate(birthUtc: Date): Date {
  const birthSunLon = getSunLongitude(birthUtc);
  const targetLon = normalizeDeg(birthSunLon - 88);

  let low = birthUtc.getTime() - 96 * 86_400_000;
  let high = birthUtc.getTime() - 82 * 86_400_000;

  for (let i = 0; i < 48; i++) {
    const mid = (low + high) / 2;
    const midLon = getSunLongitude(new Date(mid));
    const diff = signedAngleDiff(midLon, targetLon);
    if (diff < 0) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return new Date((low + high) / 2);
}

/**
 * Meeus Astronomical Algorithms (2nd ed.) mean longitude of ascending lunar node
 * for verification and cross-checking purposes.
 */
export function getMeeusMeanNodeLongitude(utcDate: Date): number {
  const jd = utcDate.getTime() / 86_400_000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525.0;
  const omega =
    125.0445479 -
    1934.1362891 * T +
    0.0020754 * T * T +
    (T * T * T) / 467441 -
    (T * T * T * T) / 60616000;
  return normalizeDeg(omega);
}
