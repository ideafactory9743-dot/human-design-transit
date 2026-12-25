import type { CenterDef, CenterId, ChannelDef, PlanetKey } from '../types/hd';

export const MANDALA_START_DEGREE = 302.0; // Gate 41 starts at 02°00'00" Aquarius (302.0° ecliptic longitude)
export const DEGREES_PER_GATE = 5.625; // 360 / 64
export const DEGREES_PER_LINE = 0.9375; // 5.625 / 6

export const MANDALA_GATE_ORDER: number[] = [
  41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3,
  27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56,
  31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50,
  28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60,
];

export const PLANET_ORDER: PlanetKey[] = [
  'Sun',
  'Earth',
  'Moon',
  'NorthNode',
  'SouthNode',
  'Mercury',
  'Venus',
  'Mars',
  'Jupiter',
  'Saturn',
  'Uranus',
  'Neptune',
  'Pluto',
];

export const PLANET_META: Record<
  PlanetKey,
  { ko: string; symbol: string; tier: 'core' | 'daily' | 'backdrop'; role: string }
> = {
  Sun: { ko: '태양', symbol: '☉', tier: 'core', role: '약 70%의 핵심 생명 에너지 · 6일 주기' },
  Earth: { ko: '지구', symbol: '⊕', tier: 'core', role: '현실 접지·균형 테마 · 6일 주기' },
  NorthNode: { ko: '북교점', symbol: '☊', tier: 'core', role: '앞으로 나아갈 환경·방향 · 약 3개월' },
  SouthNode: { ko: '남교점', symbol: '☋', tier: 'core', role: '익숙한 배경·기반 환경 · 약 3개월' },
  Moon: { ko: '달', symbol: '☽', tier: 'daily', role: '실시간 감정·무드 트리거 · 약 10시간' },
  Mercury: { ko: '수성', symbol: '☿', tier: 'daily', role: '커뮤니케이션·사고 주제 · 약 5~14일' },
  Venus: { ko: '금성', symbol: '♀', tier: 'daily', role: '가치관·관계·매력 기준 · 약 5~10일' },
  Mars: { ko: '화성', symbol: '♂', tier: 'daily', role: '추진력·갈등·변화 압력 · 약 1~3주' },
  Jupiter: { ko: '목성', symbol: '♃', tier: 'backdrop', role: '확장·규범·보상 영역 · 약 1~3개월' },
  Saturn: { ko: '토성', symbol: '♄', tier: 'backdrop', role: '책임·검증·현실 규율 · 약 2~6개월' },
  Uranus: { ko: '천왕성', symbol: '♅', tier: 'backdrop', role: '돌발 혁신·질서 재편 · 장기' },
  Neptune: { ko: '해왕성', symbol: '♆', tier: 'backdrop', role: '영감·안개·이상주의 · 장기' },
  Pluto: { ko: '명왕성', symbol: '♇', tier: 'backdrop', role: '근본적 변容·진실 탐구 · 초장기' },
};

export const ZODIAC_SIGNS_KO = [
  '양자리', '황소자리', '쌍둥이자리', '게자리',
  '사자자리', '처녀자리', '천칭자리', '전갈자리',
  '사수자리', '염소자리', '물병자리', '물고기자리',
];

export const ZODIAC_SYMBOLS = [
  '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓',
];

export const MOTOR_CENTERS: CenterId[] = ['Sacral', 'SolarPlexus', 'Heart', 'Root'];

export const CENTERS: Record<CenterId, CenterDef> = {
  Head: { id: 'Head', gates: [64, 61, 63], isMotor: false, cx: 210, cy: 52 },
  Ajna: { id: 'Ajna', gates: [47, 24, 4, 17, 43, 11], isMotor: false, cx: 210, cy: 134 },
  Throat: { id: 'Throat', gates: [62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16], isMotor: false, cx: 210, cy: 228 },
  G: { id: 'G', gates: [7, 1, 13, 25, 46, 2, 15, 10], isMotor: false, cx: 210, cy: 336 },
  Heart: { id: 'Heart', gates: [51, 21, 40, 26], isMotor: true, cx: 292, cy: 376 },
  Spleen: { id: 'Spleen', gates: [48, 57, 44, 50, 32, 28, 18], isMotor: false, cx: 74, cy: 446 },
  SolarPlexus: { id: 'SolarPlexus', gates: [36, 22, 37, 6, 49, 55, 30], isMotor: true, cx: 346, cy: 446 },
  Sacral: { id: 'Sacral', gates: [5, 14, 29, 59, 9, 3, 42, 27, 34], isMotor: true, cx: 210, cy: 456 },
  Root: { id: 'Root', gates: [53, 60, 52, 19, 39, 41, 58, 38, 54], isMotor: true, cx: 210, cy: 562 },
};

export const CENTER_ORDER: CenterId[] = [
  'Head',
  'Ajna',
  'Throat',
  'G',
  'Heart',
  'Spleen',
  'SolarPlexus',
  'Sacral',
  'Root',
];

export const GATE_TO_CENTER: Record<number, CenterId> = (() => {
  const map: Record<number, CenterId> = {};
  for (const centerId of CENTER_ORDER) {
    for (const gate of CENTERS[centerId].gates) {
      map[gate] = centerId;
    }
  }
  return map;
})();

export const CHANNELS: ChannelDef[] = [
  // Head <-> Ajna (3)
  { id: '64-47', gateA: 64, gateB: 47, centerA: 'Head', centerB: 'Ajna', pA: [194, 78], pMid: [194, 91], pB: [194, 104] },
  { id: '61-24', gateA: 61, gateB: 24, centerA: 'Head', centerB: 'Ajna', pA: [210, 78], pMid: [210, 91], pB: [210, 104] },
  { id: '63-4', gateA: 63, gateB: 4, centerA: 'Head', centerB: 'Ajna', pA: [226, 78], pMid: [226, 91], pB: [226, 104] },

  // Ajna <-> Throat (3)
  { id: '17-62', gateA: 17, gateB: 62, centerA: 'Ajna', centerB: 'Throat', pA: [194, 148], pMid: [194, 171], pB: [194, 194] },
  { id: '43-23', gateA: 43, gateB: 23, centerA: 'Ajna', centerB: 'Throat', pA: [210, 168], pMid: [210, 181], pB: [210, 194] },
  { id: '11-56', gateA: 11, gateB: 56, centerA: 'Ajna', centerB: 'Throat', pA: [226, 148], pMid: [226, 171], pB: [226, 194] },

  // Throat <-> Spleen (2)
  { id: '16-48', gateA: 16, gateB: 48, centerA: 'Throat', centerB: 'Spleen', pA: [176, 212], pMid: [106, 294], pB: [56, 414], qA: [120, 232], qB: [64, 344] },
  { id: '20-57', gateA: 20, gateB: 57, centerA: 'Throat', centerB: 'Spleen', pA: [176, 240], pMid: [120, 322], pB: [76, 424] },

  // Throat <-> Sacral (1)
  { id: '20-34', gateA: 20, gateB: 34, centerA: 'Throat', centerB: 'Sacral', pA: [176, 250], pMid: [126, 360], pB: [176, 434], qA: [118, 294], qB: [132, 410] },

  // Throat <-> G (4)
  { id: '20-10', gateA: 20, gateB: 10, centerA: 'Throat', centerB: 'G', pA: [182, 262], pMid: [158, 298], pB: [180, 324], qA: [164, 274], qB: [156, 316] },
  { id: '31-7', gateA: 31, gateB: 7, centerA: 'Throat', centerB: 'G', pA: [196, 262], pMid: [196, 286], pB: [196, 308] },
  { id: '8-1', gateA: 8, gateB: 1, centerA: 'Throat', centerB: 'G', pA: [210, 262], pMid: [210, 278], pB: [210, 294] },
  { id: '33-13', gateA: 33, gateB: 13, centerA: 'Throat', centerB: 'G', pA: [224, 262], pMid: [224, 286], pB: [224, 308] },

  // Throat <-> Heart (1)
  { id: '45-21', gateA: 45, gateB: 21, centerA: 'Throat', centerB: 'Heart', pA: [244, 254], pMid: [272, 306], pB: [292, 348] },

  // Throat <-> SolarPlexus (2)
  { id: '35-36', gateA: 35, gateB: 36, centerA: 'Throat', centerB: 'SolarPlexus', pA: [244, 212], pMid: [314, 294], pB: [364, 414], qA: [300, 232], qB: [356, 344] },
  { id: '12-22', gateA: 12, gateB: 22, centerA: 'Throat', centerB: 'SolarPlexus', pA: [244, 232], pMid: [304, 306], pB: [344, 424], qA: [284, 256], qB: [338, 356] },

  // G <-> Spleen (1)
  { id: '10-57', gateA: 10, gateB: 57, centerA: 'G', centerB: 'Spleen', pA: [176, 344], pMid: [132, 384], pB: [88, 432] },

  // G <-> Sacral (4)
  { id: '10-34', gateA: 10, gateB: 34, centerA: 'G', centerB: 'Sacral', pA: [182, 350], pMid: [164, 392], pB: [180, 422] },
  { id: '15-5', gateA: 15, gateB: 5, centerA: 'G', centerB: 'Sacral', pA: [196, 364], pMid: [196, 394], pB: [196, 422] },
  { id: '2-14', gateA: 2, gateB: 14, centerA: 'G', centerB: 'Sacral', pA: [210, 378], pMid: [210, 400], pB: [210, 422] },
  { id: '46-29', gateA: 46, gateB: 29, centerA: 'G', centerB: 'Sacral', pA: [224, 364], pMid: [224, 394], pB: [224, 422] },

  // G <-> Heart (1)
  { id: '25-51', gateA: 25, gateB: 51, centerA: 'G', centerB: 'Heart', pA: [244, 344], pMid: [264, 358], pB: [280, 368] },

  // Heart <-> Spleen (1) — arches cleanly between G bottom and Sacral top at y=404
  { id: '26-44', gateA: 26, gateB: 44, centerA: 'Heart', centerB: 'Spleen', pA: [266, 392], pMid: [196, 404], pB: [104, 440], qA: [238, 406], qB: [148, 408] },

  // Heart <-> SolarPlexus (1)
  { id: '40-37', gateA: 40, gateB: 37, centerA: 'Heart', centerB: 'SolarPlexus', pA: [306, 396], pMid: [318, 416], pB: [326, 434] },

  // Spleen <-> Sacral (2)
  { id: '57-34', gateA: 57, gateB: 34, centerA: 'Spleen', centerB: 'Sacral', pA: [104, 446], pMid: [140, 446], pB: [176, 446] },
  { id: '50-27', gateA: 50, gateB: 27, centerA: 'Spleen', centerB: 'Sacral', pA: [96, 462], pMid: [136, 466], pB: [176, 468] },

  // Spleen <-> Root (3)
  { id: '32-54', gateA: 32, gateB: 54, centerA: 'Spleen', centerB: 'Root', pA: [84, 470], pMid: [130, 506], pB: [176, 538] },
  { id: '28-38', gateA: 28, gateB: 38, centerA: 'Spleen', centerB: 'Root', pA: [70, 478], pMid: [120, 520], pB: [176, 558] },
  { id: '18-58', gateA: 18, gateB: 58, centerA: 'Spleen', centerB: 'Root', pA: [56, 478], pMid: [106, 534], pB: [176, 578], qA: [72, 514], qB: [134, 566] },

  // SolarPlexus <-> Sacral (1)
  { id: '6-59', gateA: 6, gateB: 59, centerA: 'SolarPlexus', centerB: 'Sacral', pA: [314, 456], pMid: [279, 456], pB: [244, 456] },

  // SolarPlexus <-> Root (3)
  { id: '49-19', gateA: 49, gateB: 19, centerA: 'SolarPlexus', centerB: 'Root', pA: [336, 470], pMid: [290, 506], pB: [244, 538] },
  { id: '55-39', gateA: 55, gateB: 39, centerA: 'SolarPlexus', centerB: 'Root', pA: [350, 478], pMid: [300, 520], pB: [244, 558] },
  { id: '30-41', gateA: 30, gateB: 41, centerA: 'SolarPlexus', centerB: 'Root', pA: [364, 478], pMid: [314, 534], pB: [244, 578], qA: [348, 514], qB: [286, 566] },

  // Sacral <-> Root (3)
  { id: '42-53', gateA: 42, gateB: 53, centerA: 'Sacral', centerB: 'Root', pA: [194, 490], pMid: [194, 509], pB: [194, 528] },
  { id: '3-60', gateA: 3, gateB: 60, centerA: 'Sacral', centerB: 'Root', pA: [210, 490], pMid: [210, 509], pB: [210, 528] },
  { id: '9-52', gateA: 9, gateB: 52, centerA: 'Sacral', centerB: 'Root', pA: [226, 490], pMid: [226, 509], pB: [226, 528] },
];

export const CHANNEL_MAP: Record<string, ChannelDef> = Object.fromEntries(
  CHANNELS.map((c) => [c.id, c])
);
