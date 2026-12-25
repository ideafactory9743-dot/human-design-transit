import assert from 'node:assert/strict';
import * as Astronomy from 'astronomy-engine';
import { CENTERS, CHANNELS, MANDALA_GATE_ORDER } from '../src/data/hdStructure';
import {
  findDesignDate,
  getMeeusMeanNodeLongitude,
  getSunLongitude,
  getTrueNorthNodeLongitude,
  longitudeToGateLineColor,
  signedAngleDiff,
} from '../src/lib/astronomy';
import { analyzePersonalTransit, calculateNatalChart, scanUpcomingTransits } from '../src/lib/hdEngine';
import { convertBirthInputToUtc } from '../src/lib/timezone';

console.log('=== Human Design Engine Verification ===\n');

// 1. MANDALA_GATE_ORDER check
assert.equal(MANDALA_GATE_ORDER.length, 64, 'Mandala must have 64 gates');
const uniqueGates = new Set(MANDALA_GATE_ORDER);
assert.equal(uniqueGates.size, 64, 'Mandala gates must be unique');
for (let g = 1; g <= 64; g++) {
  assert.ok(uniqueGates.has(g), `Missing gate ${g} in mandala`);
}
console.log('[PASS] MANDALA_GATE_ORDER: 64 unique gates (1..64)');

// 2. CHANNELS invariants
assert.equal(CHANNELS.length, 36, 'Must have 36 channels');
for (const ch of CHANNELS) {
  assert.ok(
    CENTERS[ch.centerA].gates.includes(ch.gateA),
    `Gate ${ch.gateA} is not in center ${ch.centerA} for channel ${ch.id}`
  );
  assert.ok(
    CENTERS[ch.centerB].gates.includes(ch.gateB),
    `Gate ${ch.gateB} is not in center ${ch.centerB} for channel ${ch.id}`
  );
}
const allCenterGates = Object.values(CENTERS).flatMap((c) => c.gates);
assert.equal(allCenterGates.length, 64, '9 centers must contain 64 gates total');
assert.equal(new Set(allCenterGates).size, 64, 'No duplicate gates across centers');
console.log('[PASS] CHANNELS & CENTERS: 36 valid channels, 64 disjoint center gates');

// 3. Key ecliptic degree -> gate/line mappings
const g41 = longitudeToGateLineColor(302.0);
assert.equal(g41.gate, 41);
assert.equal(g41.line, 1);
console.log(`[PASS] 302.0° -> Gate ${g41.gate}.${g41.line} (expected 41.1)`);

const g25 = longitudeToGateLineColor(0.0);
assert.equal(g25.gate, 25);
assert.equal(g25.line, 2);
console.log(`[PASS] 0.0° Aries -> Gate ${g25.gate}.${g25.line} (expected 25.2)`);

// 4. Design Date (88° solar arc)
const sampleBirthUtc = new Date('1992-08-14T00:30:00Z');
const designUtc = findDesignDate(sampleBirthUtc);
const birthSun = getSunLongitude(sampleBirthUtc);
const designSun = getSunLongitude(designUtc);
const arcDiff = Math.abs(signedAngleDiff(birthSun, designSun) - 88);
assert.ok(arcDiff < 0.0001, `Design arc diff too large: ${arcDiff}`);
console.log(`[PASS] findDesignDate: arc = ${signedAngleDiff(birthSun, designSun).toFixed(6)}° (error ${arcDiff.toFixed(7)}°)`);

// 5. True North Node vs Meeus Mean Node across multiple years
for (const iso of [
  '1975-03-21T12:00:00Z',
  '1988-07-15T04:30:00Z',
  '2000-01-01T12:00:00Z',
  '2026-12-25T14:07:00Z',
]) {
  const d = new Date(iso);
  const t = Astronomy.MakeTime(d);
  const rot = Astronomy.Rotation_EQJ_ECT(t);
  const trueNode = getTrueNorthNodeLongitude(t, rot);
  const meanNode = getMeeusMeanNodeLongitude(d);
  const diff = Math.abs(signedAngleDiff(trueNode, meanNode));
  assert.ok(diff <= 1.85, `Node mismatch for ${iso}: true=${trueNode}, mean=${meanNode}, diff=${diff}`);
  console.log(`[PASS] NorthNode ${iso.slice(0, 10)}: True=${trueNode.toFixed(3)}°, Mean=${meanNode.toFixed(3)}°, Δ=${diff.toFixed(3)}°`);
}

// 6. Korea Historical DST (1988-07-15 14:30 Asia/Seoul)
const dstAuto = convertBirthInputToUtc({
  name: 'DST Test',
  year: 1988,
  month: 7,
  day: 15,
  hour: 14,
  minute: 30,
  cityLabel: '서울',
  timeZone: 'Asia/Seoul',
});
assert.equal(dstAuto.appliedOffsetMinutes, 600);
assert.equal(dstAuto.utcDate.toISOString(), '1988-07-15T04:30:00.000Z');
assert.equal(dstAuto.isHistoricalSpecialOffset, true);

const dstManual = convertBirthInputToUtc({
  name: 'DST Manual',
  year: 1988,
  month: 7,
  day: 15,
  hour: 14,
  minute: 30,
  cityLabel: '서울',
  timeZone: 'Asia/Seoul',
  useManualOffset: true,
  manualOffsetMinutes: 540,
});
assert.equal(dstManual.appliedOffsetMinutes, 540);
assert.equal(dstManual.utcDate.toISOString(), '1988-07-15T05:30:00.000Z');
console.log('[PASS] Korea DST 1988-07-15: auto=UTC+10:00 (04:30Z), manual=UTC+09:00 (05:30Z)');

// 7. Personal chart + transit overlay smoke test
const chart = calculateNatalChart({
  name: '테스트',
  year: 1992,
  month: 8,
  day: 14,
  hour: 9,
  minute: 30,
  cityLabel: '서울',
  timeZone: 'Asia/Seoul',
});
const overlay = analyzePersonalTransit(chart, new Date('2026-12-25T14:07:00Z'));
const forecast = scanUpcomingTransits(chart, new Date('2026-12-25T14:07:00Z'), 7, 2);

console.log('\n--- Sample Calculation Snapshot ---');
console.log(`Type: ${chart.type} | Authority: ${chart.authority} | Profile: ${chart.profile} | Def: ${chart.definition}`);
console.log(`Natal Defined Centers: ${chart.definedCenters.join(', ')}`);
console.log(`Composite Defined Centers: ${overlay.compositeDefinedCenters.join(', ')}`);
console.log(`Personal Bridges (${overlay.personalBridges.length}): ${overlay.personalBridges.map((c) => c.channel.id).join(', ') || 'none'}`);
console.log(`Resonant Collective (${overlay.resonantCollective.length}): ${overlay.resonantCollective.map((c) => c.channel.id).join(', ') || 'none'}`);
console.log(`Collective Only (${overlay.collectiveOnly.length}): ${overlay.collectiveOnly.map((c) => c.channel.id).join(', ') || 'none'}`);
console.log(`Newly Conditioned Centers: ${overlay.newlyConditionedCenters.map((c) => c.center).join(', ') || 'none'}`);
console.log(`7-day Forecast Events: ${forecast.length}`);
console.log('\nALL VERIFICATION CHECKS PASSED!');
