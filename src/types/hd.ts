export type CenterId =
  | 'Head'
  | 'Ajna'
  | 'Throat'
  | 'G'
  | 'Heart'
  | 'Spleen'
  | 'SolarPlexus'
  | 'Sacral'
  | 'Root';

export type PlanetKey =
  | 'Sun'
  | 'Earth'
  | 'Moon'
  | 'NorthNode'
  | 'SouthNode'
  | 'Mercury'
  | 'Venus'
  | 'Mars'
  | 'Jupiter'
  | 'Saturn'
  | 'Uranus'
  | 'Neptune'
  | 'Pluto';

export type HDTypeId =
  | 'Manifesting Generator'
  | 'Generator'
  | 'Projector'
  | 'Manifestor'
  | 'Reflector';

export type AuthorityId =
  | 'Emotional'
  | 'Sacral'
  | 'Splenic'
  | 'Ego Manifested'
  | 'Ego Projected'
  | 'Self-Projected'
  | 'Mental'
  | 'Lunar';

export type DefinitionTypeId =
  | 'No Definition'
  | 'Single'
  | 'Split'
  | 'Triple Split'
  | 'Quadruple Split';

export type CircuitType =
  | '개인성 (Individual)'
  | '집단성·논리 (Logical)'
  | '집단성·추상 (Abstract)'
  | '부족성 (Tribal)'
  | '통합 (Integration)';

export interface BirthInput {
  id?: string;
  name: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  cityLabel: string;
  timeZone: string;
  useManualOffset?: boolean;
  manualOffsetMinutes?: number;
  unknownTime?: boolean;
}

export interface TimezoneConversionResult {
  utcDate: Date;
  appliedOffsetMinutes: number;
  offsetLabel: string;
  isHistoricalSpecialOffset: boolean;
  historicalNotice?: string;
}

export interface PlanetActivation {
  planet: PlanetKey;
  source: 'personality' | 'design' | 'transit';
  longitude: number;
  zodiacSign: string;
  zodiacDegree: number;
  gate: number;
  line: number;
  color: number;
  isRetrograde: boolean;
}

export interface ChannelDef {
  id: string; // e.g. "1-8" (always sorted ascending? No, kept canonical as gateA-gateB)
  gateA: number;
  gateB: number;
  centerA: CenterId;
  centerB: CenterId;
  // SVG 3-point path for half-channel rendering: pA -> pMid (gateA), pMid -> pB (gateB)
  pA: [number, number];
  pMid: [number, number];
  pB: [number, number];
  // Optional bezier control points for curved channels (e.g. 26-44, 20-34)
  qA?: [number, number];
  qB?: [number, number];
}

export interface CenterDef {
  id: CenterId;
  gates: number[];
  isMotor: boolean;
  cx: number;
  cy: number;
}

export interface IncarnationCrossInfo {
  angle: '우각 (Right Angle)' | '병치 (Juxtaposition)' | '좌각 (Left Angle)';
  pSunGate: number;
  pEarthGate: number;
  dSunGate: number;
  dEarthGate: number;
  label: string;
}

export interface NatalChart {
  input: BirthInput;
  birthUtc: Date;
  designUtc: Date;
  timezoneInfo: TimezoneConversionResult;
  personality: PlanetActivation[];
  design: PlanetActivation[];
  natalGates: number[];
  personalityGates: number[];
  designGates: number[];
  definedChannels: ChannelDef[];
  definedCenters: CenterId[];
  undefinedCenters: CenterId[];
  hangingGates: number[];
  type: HDTypeId;
  authority: AuthorityId;
  profile: string;
  definition: DefinitionTypeId;
  componentCount: number;
  hasMotorToThroat: boolean;
  incarnationCross: IncarnationCrossInfo;
}

export interface SkyTransit {
  dateUtc: Date;
  activations: PlanetActivation[];
  transitGates: number[];
  collectiveChannels: ChannelDef[];
  collectiveDefinedCenters: CenterId[];
}

export type ActiveChannelKind =
  | 'personal_bridge'
  | 'personal_resonant_collective'
  | 'collective_only'
  | 'natal_reinforced'
  | 'natal_base';

export interface AnalyzedChannel {
  channel: ChannelDef;
  kind: ActiveChannelKind;
  natalGateA: boolean;
  natalGateB: boolean;
  transitGateA: boolean;
  transitGateB: boolean;
  natalPlanetsA: PlanetActivation[];
  natalPlanetsB: PlanetActivation[];
  transitPlanetsA: PlanetActivation[];
  transitPlanetsB: PlanetActivation[];
  bridgedCenterNewlyDefined: CenterId[];
  bridgesSplit: boolean;
}

export interface ConditionedCenterInfo {
  center: CenterId;
  causedByChannels: AnalyzedChannel[];
  hasPersonalBridge: boolean;
  isMotorWarning: boolean;
  isEmotionalWarning: boolean;
  isSacralWarning: boolean;
}

export type PlanetaryInteractionType =
  | 'bridge'
  | 'harmonic_return'
  | 'collective_channel'
  | 'center_activation';

export interface PlanetaryTransitAnalysis {
  activation: PlanetActivation;
  tier: 'core' | 'daily' | 'backdrop';
  interactionType: PlanetaryInteractionType;
  bridgedChannels: {
    channel: ChannelDef;
    partnerGate: number;
    natalPartners: PlanetActivation[];
  }[];
  harmonicNatalMatches: PlanetActivation[];
  collectiveChannels: ChannelDef[];
  center: CenterId;
  isCenterNatalDefined: boolean;
  isCenterNowDefined: boolean;
}

export interface SplitBridgeInfo {
  bridged: boolean;
  natalComponents: number;
  compositeComponents: number;
  bridgingChannels: AnalyzedChannel[];
}

export interface PersonalTransitOverlay {
  natal: NatalChart;
  transit: SkyTransit;
  compositeGates: number[];
  compositeDefinedCenters: CenterId[];
  compositeType: HDTypeId;
  compositeAuthority: AuthorityId;
  compositeHasMotorToThroat: boolean;
  motorToThroatNewlyConnected: boolean;
  channels: AnalyzedChannel[];
  personalBridges: AnalyzedChannel[];
  resonantCollective: AnalyzedChannel[];
  collectiveOnly: AnalyzedChannel[];
  natalReinforced: AnalyzedChannel[];
  natalBase: AnalyzedChannel[];
  newlyConditionedCenters: ConditionedCenterInfo[];
  splitBridge: SplitBridgeInfo;
  planetaryAnalyses: PlanetaryTransitAnalysis[];
}

export interface ForecastEvent {
  id: string;
  channel: ChannelDef;
  kind: 'personal_bridge' | 'personal_resonant_collective';
  startUtc: Date;
  endUtc: Date;
  ongoingAtStart: boolean;
  ongoingAtEnd: boolean;
  primaryTransitPlanets: PlanetKey[];
  transitGate: number;
  natalGate: number;
}
