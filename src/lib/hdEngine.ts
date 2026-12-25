import {
  CENTER_ORDER,
  CHANNELS,
  GATE_TO_CENTER,
  MOTOR_CENTERS,
  PLANET_META,
} from '../data/hdStructure';
import type {
  ActiveChannelKind,
  AnalyzedChannel,
  AuthorityId,
  BirthInput,
  CenterId,
  ChannelDef,
  ConditionedCenterInfo,
  DefinitionTypeId,
  ForecastEvent,
  HDTypeId,
  IncarnationCrossInfo,
  NatalChart,
  PersonalTransitOverlay,
  PlanetActivation,
  PlanetaryInteractionType,
  PlanetaryTransitAnalysis,
  PlanetKey,
  SkyTransit,
} from '../types/hd';
import { calculateActivations, findDesignDate } from './astronomy';
import { convertBirthInputToUtc } from './timezone';

function getDefinedChannels(gateSet: Set<number>): ChannelDef[] {
  return CHANNELS.filter((ch) => gateSet.has(ch.gateA) && gateSet.has(ch.gateB));
}

function getDefinedCenters(definedChannels: ChannelDef[]): Set<CenterId> {
  const centers = new Set<CenterId>();
  for (const ch of definedChannels) {
    centers.add(ch.centerA);
    centers.add(ch.centerB);
  }
  return centers;
}

function buildAdjacency(definedChannels: ChannelDef[]): Map<CenterId, Set<CenterId>> {
  const adj = new Map<CenterId, Set<CenterId>>();
  for (const ch of definedChannels) {
    if (!adj.has(ch.centerA)) adj.set(ch.centerA, new Set());
    if (!adj.has(ch.centerB)) adj.set(ch.centerB, new Set());
    adj.get(ch.centerA)!.add(ch.centerB);
    adj.get(ch.centerB)!.add(ch.centerA);
  }
  return adj;
}

function checkMotorToThroat(definedCenters: Set<CenterId>, definedChannels: ChannelDef[]): boolean {
  if (!definedCenters.has('Throat')) return false;
  const adj = buildAdjacency(definedChannels);
  const visited = new Set<CenterId>(['Throat']);
  const queue: CenterId[] = ['Throat'];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (MOTOR_CENTERS.includes(cur)) return true;
    const neighbors = adj.get(cur);
    if (!neighbors) continue;
    for (const next of neighbors) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return false;
}

function countConnectedComponents(definedCenters: Set<CenterId>, definedChannels: ChannelDef[]): number {
  if (definedCenters.size === 0) return 0;
  const adj = buildAdjacency(definedChannels);
  const visited = new Set<CenterId>();
  let count = 0;

  for (const center of definedCenters) {
    if (visited.has(center)) continue;
    count++;
    const queue: CenterId[] = [center];
    visited.add(center);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const neighbors = adj.get(cur);
      if (!neighbors) continue;
      for (const next of neighbors) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
  }
  return count;
}

function getDefinitionLabel(componentCount: number): DefinitionTypeId {
  if (componentCount <= 0) return 'No Definition';
  if (componentCount === 1) return 'Single';
  if (componentCount === 2) return 'Split';
  if (componentCount === 3) return 'Triple Split';
  return 'Quadruple Split';
}

function determineType(definedCenters: Set<CenterId>, hasMotorToThroat: boolean): HDTypeId {
  if (definedCenters.size === 0) return 'Reflector';
  const sacralDefined = definedCenters.has('Sacral');
  if (sacralDefined && hasMotorToThroat) return 'Manifesting Generator';
  if (sacralDefined) return 'Generator';
  if (hasMotorToThroat) return 'Manifestor';
  return 'Projector';
}

function determineAuthority(definedCenters: Set<CenterId>, hasMotorToThroat: boolean): AuthorityId {
  if (definedCenters.has('SolarPlexus')) return 'Emotional';
  if (definedCenters.has('Sacral')) return 'Sacral';
  if (definedCenters.has('Spleen')) return 'Splenic';
  if (definedCenters.has('Heart')) return hasMotorToThroat ? 'Ego Manifested' : 'Ego Projected';
  if (definedCenters.has('G')) return 'Self-Projected';
  if (definedCenters.has('Ajna') || definedCenters.has('Head')) return 'Mental';
  return 'Lunar';
}

function determineIncarnationCross(
  personality: PlanetActivation[],
  design: PlanetActivation[],
  profile: string
): IncarnationCrossInfo {
  const pSun = personality.find((p) => p.planet === 'Sun')!;
  const pEarth = personality.find((p) => p.planet === 'Earth')!;
  const dSun = design.find((p) => p.planet === 'Sun')!;
  const dEarth = design.find((p) => p.planet === 'Earth')!;

  let angle: IncarnationCrossInfo['angle'] = '우각 (Right Angle)';
  if (profile === '4/1') {
    angle = '병치 (Juxtaposition)';
  } else if (['5/1', '5/2', '6/2', '6/3'].includes(profile)) {
    angle = '좌각 (Left Angle)';
  }

  return {
    angle,
    pSunGate: pSun.gate,
    pEarthGate: pEarth.gate,
    dSunGate: dSun.gate,
    dEarthGate: dEarth.gate,
    label: `${angle} 크로스 (${pSun.gate}/${pEarth.gate} | ${dSun.gate}/${dEarth.gate})`,
  };
}

export function calculateNatalChart(input: BirthInput): NatalChart {
  const timezoneInfo = convertBirthInputToUtc(input);
  const birthUtc = timezoneInfo.utcDate;
  const designUtc = findDesignDate(birthUtc);

  const personality = calculateActivations(birthUtc, 'personality');
  const design = calculateActivations(designUtc, 'design');

  const pGates = Array.from(new Set(personality.map((p) => p.gate))).sort((a, b) => a - b);
  const dGates = Array.from(new Set(design.map((p) => p.gate))).sort((a, b) => a - b);
  const natalGateSet = new Set<number>([...pGates, ...dGates]);
  const natalGates = Array.from(natalGateSet).sort((a, b) => a - b);

  const definedChannels = getDefinedChannels(natalGateSet);
  const definedCentersSet = getDefinedCenters(definedChannels);
  const definedCenters = CENTER_ORDER.filter((c) => definedCentersSet.has(c));
  const undefinedCenters = CENTER_ORDER.filter((c) => !definedCentersSet.has(c));

  // Any natal gate that participates in at least one UNDEFINED channel is a hanging gate
  // (including integration gates like 20 even if 20-34 is already defined!).
  const hangingSet = new Set<number>();
  for (const ch of CHANNELS) {
    const hasA = natalGateSet.has(ch.gateA);
    const hasB = natalGateSet.has(ch.gateB);
    if (hasA && !hasB) hangingSet.add(ch.gateA);
    if (hasB && !hasA) hangingSet.add(ch.gateB);
  }
  const hangingGates = Array.from(hangingSet).sort((a, b) => a - b);

  const hasMotorToThroat = checkMotorToThroat(definedCentersSet, definedChannels);
  const componentCount = countConnectedComponents(definedCentersSet, definedChannels);
  const type = determineType(definedCentersSet, hasMotorToThroat);
  const authority = determineAuthority(definedCentersSet, hasMotorToThroat);

  const pSun = personality.find((p) => p.planet === 'Sun')!;
  const dSun = design.find((p) => p.planet === 'Sun')!;
  const profile = `${pSun.line}/${dSun.line}`;
  const incarnationCross = determineIncarnationCross(personality, design, profile);

  return {
    input,
    birthUtc,
    designUtc,
    timezoneInfo,
    personality,
    design,
    natalGates,
    personalityGates: pGates,
    designGates: dGates,
    definedChannels,
    definedCenters,
    undefinedCenters,
    hangingGates,
    type,
    authority,
    profile,
    definition: getDefinitionLabel(componentCount),
    componentCount,
    hasMotorToThroat,
    incarnationCross,
  };
}

export function calculateSkyTransit(dateUtc: Date): SkyTransit {
  const activations = calculateActivations(dateUtc, 'transit');
  const transitGateSet = new Set<number>(activations.map((a) => a.gate));
  const transitGates = Array.from(transitGateSet).sort((a, b) => a - b);
  const collectiveChannels = getDefinedChannels(transitGateSet);
  const centersSet = getDefinedCenters(collectiveChannels);
  const collectiveDefinedCenters = CENTER_ORDER.filter((c) => centersSet.has(c));

  return {
    dateUtc,
    activations,
    transitGates,
    collectiveChannels,
    collectiveDefinedCenters,
  };
}

export function analyzePersonalTransit(
  natal: NatalChart,
  transitDateUtc: Date
): PersonalTransitOverlay {
  const transit = calculateSkyTransit(transitDateUtc);

  const natalGateSet = new Set<number>(natal.natalGates);
  const transitGateSet = new Set<number>(transit.transitGates);
  const compositeGateSet = new Set<number>([...natal.natalGates, ...transit.transitGates]);
  const natalCenterSet = new Set<CenterId>(natal.definedCenters);

  const natalPlanetsByGate = new Map<number, PlanetActivation[]>();
  for (const act of [...natal.personality, ...natal.design]) {
    if (!natalPlanetsByGate.has(act.gate)) natalPlanetsByGate.set(act.gate, []);
    natalPlanetsByGate.get(act.gate)!.push(act);
  }

  const transitPlanetsByGate = new Map<number, PlanetActivation[]>();
  for (const act of transit.activations) {
    if (!transitPlanetsByGate.has(act.gate)) transitPlanetsByGate.set(act.gate, []);
    transitPlanetsByGate.get(act.gate)!.push(act);
  }

  const compositeChannels = getDefinedChannels(compositeGateSet);
  const compositeCenterSet = getDefinedCenters(compositeChannels);
  const compositeDefinedCenters = CENTER_ORDER.filter((c) => compositeCenterSet.has(c));

  const compositeHasMotorToThroat = checkMotorToThroat(compositeCenterSet, compositeChannels);
  const compositeType = determineType(compositeCenterSet, compositeHasMotorToThroat);
  const compositeAuthority = determineAuthority(compositeCenterSet, compositeHasMotorToThroat);
  const compositeComponents = countConnectedComponents(compositeCenterSet, compositeChannels);

  // Check if natal disconnected groups are now connected in composite graph
  const natalCenterGroups = getConnectedCenterGroups(natalCenterSet, natal.definedChannels);
  const compositeAdj = buildAdjacency(compositeChannels);

  const isSplitBridgedByChannel = (ch: ChannelDef): boolean => {
    if (natalCenterGroups.length < 2) return false;
    const gA = natalCenterGroups.findIndex((g) => g.has(ch.centerA));
    const gB = natalCenterGroups.findIndex((g) => g.has(ch.centerB));
    return gA !== -1 && gB !== -1 && gA !== gB;
  };

  let splitBridged = false;
  if (natalCenterGroups.length >= 2) {
    // Check if any two distinct natal groups are reachable from each other in composite
    for (let i = 0; i < natalCenterGroups.length && !splitBridged; i++) {
      const start = Array.from(natalCenterGroups[i])[0];
      const reachable = getReachable(start, compositeAdj);
      for (let j = i + 1; j < natalCenterGroups.length; j++) {
        for (const target of natalCenterGroups[j]) {
          if (reachable.has(target)) {
            splitBridged = true;
            break;
          }
        }
        if (splitBridged) break;
      }
    }
  }

  const channels: AnalyzedChannel[] = [];
  for (const ch of compositeChannels) {
    const nA = natalGateSet.has(ch.gateA);
    const nB = natalGateSet.has(ch.gateB);
    const tA = transitGateSet.has(ch.gateA);
    const tB = transitGateSet.has(ch.gateB);

    let kind: ActiveChannelKind;
    if (nA && nB) {
      kind = tA || tB ? 'natal_reinforced' : 'natal_base';
    } else if ((nA && tB && !tA) || (nB && tA && !tB)) {
      kind = 'personal_bridge';
    } else if (tA && tB && (nA || nB)) {
      kind = 'personal_resonant_collective';
    } else {
      kind = 'collective_only';
    }

    const bridgedCenterNewlyDefined: CenterId[] = [];
    if (!natalCenterSet.has(ch.centerA) && compositeCenterSet.has(ch.centerA)) {
      bridgedCenterNewlyDefined.push(ch.centerA);
    }
    if (!natalCenterSet.has(ch.centerB) && compositeCenterSet.has(ch.centerB)) {
      bridgedCenterNewlyDefined.push(ch.centerB);
    }

    channels.push({
      channel: ch,
      kind,
      natalGateA: nA,
      natalGateB: nB,
      transitGateA: tA,
      transitGateB: tB,
      natalPlanetsA: natalPlanetsByGate.get(ch.gateA) ?? [],
      natalPlanetsB: natalPlanetsByGate.get(ch.gateB) ?? [],
      transitPlanetsA: transitPlanetsByGate.get(ch.gateA) ?? [],
      transitPlanetsB: transitPlanetsByGate.get(ch.gateB) ?? [],
      bridgedCenterNewlyDefined,
      bridgesSplit: isSplitBridgedByChannel(ch),
    });
  }

  const personalBridges = channels.filter((c) => c.kind === 'personal_bridge');
  const resonantCollective = channels.filter((c) => c.kind === 'personal_resonant_collective');
  const collectiveOnly = channels.filter((c) => c.kind === 'collective_only');
  const natalReinforced = channels.filter((c) => c.kind === 'natal_reinforced');
  const natalBase = channels.filter((c) => c.kind === 'natal_base');

  // Newly conditioned centers
  const newlyConditionedCenters: ConditionedCenterInfo[] = [];
  for (const centerId of CENTER_ORDER) {
    if (!natalCenterSet.has(centerId) && compositeCenterSet.has(centerId)) {
      const causing = channels.filter(
        (c) =>
          (c.channel.centerA === centerId || c.channel.centerB === centerId) &&
          (c.kind === 'personal_bridge' ||
            c.kind === 'personal_resonant_collective' ||
            c.kind === 'collective_only')
      );
      newlyConditionedCenters.push({
        center: centerId,
        causedByChannels: causing,
        hasPersonalBridge: causing.some((c) => c.kind === 'personal_bridge'),
        isMotorWarning: MOTOR_CENTERS.includes(centerId),
        isEmotionalWarning: centerId === 'SolarPlexus',
        isSacralWarning: centerId === 'Sacral',
      });
    }
  }

  // Bridging channels for split definition
  const bridgingChannels: AnalyzedChannel[] = [];
  if (splitBridged) {
    for (const c of [...personalBridges, ...resonantCollective, ...collectiveOnly]) {
      if (c.bridgesSplit) {
        bridgingChannels.push(c);
      }
    }
    // If multi-hop bridge connected split islands, include personal bridges & collective touching natal groups
    if (bridgingChannels.length === 0) {
      for (const c of [...personalBridges, ...resonantCollective, ...collectiveOnly]) {
        const touchesGroup = natalCenterGroups.some(
          (g) => g.has(c.channel.centerA) || g.has(c.channel.centerB)
        );
        if (touchesGroup) bridgingChannels.push(c);
      }
    }
  }

  // Per-planet interaction analysis
  const planetaryAnalyses: PlanetaryTransitAnalysis[] = transit.activations.map((act) => {
    const bridgedChannels: PlanetaryTransitAnalysis['bridgedChannels'] = [];
    const collectiveChs: ChannelDef[] = [];

    for (const ch of CHANNELS) {
      const isGateA = ch.gateA === act.gate;
      const isGateB = ch.gateB === act.gate;
      if (!isGateA && !isGateB) continue;

      const partnerGate = isGateA ? ch.gateB : ch.gateA;
      const natalHasSelf = natalGateSet.has(act.gate);
      const natalHasPartner = natalGateSet.has(partnerGate);
      const transitHasPartner = transitGateSet.has(partnerGate);

      // Personal bridge: natal doesn't already own the channel, natal owns partner, transit completes it
      if (natalHasPartner && !(natalHasSelf && natalHasPartner)) {
        bridgedChannels.push({
          channel: ch,
          partnerGate,
          natalPartners: natalPlanetsByGate.get(partnerGate) ?? [],
        });
      }

      if (transitHasPartner) {
        collectiveChs.push(ch);
      }
    }

    const harmonicNatalMatches = natalPlanetsByGate.get(act.gate) ?? [];

    let interactionType: PlanetaryInteractionType = 'center_activation';
    if (bridgedChannels.length > 0) {
      interactionType = 'bridge';
    } else if (harmonicNatalMatches.length > 0) {
      interactionType = 'harmonic_return';
    } else if (collectiveChs.length > 0) {
      interactionType = 'collective_channel';
    }

    const center = GATE_TO_CENTER[act.gate];

    return {
      activation: act,
      tier: PLANET_META[act.planet].tier,
      interactionType,
      bridgedChannels,
      harmonicNatalMatches,
      collectiveChannels: collectiveChs,
      center,
      isCenterNatalDefined: natalCenterSet.has(center),
      isCenterNowDefined: compositeCenterSet.has(center),
    };
  });

  return {
    natal,
    transit,
    compositeGates: Array.from(compositeGateSet).sort((a, b) => a - b),
    compositeDefinedCenters,
    compositeType,
    compositeAuthority,
    compositeHasMotorToThroat,
    motorToThroatNewlyConnected: !natal.hasMotorToThroat && compositeHasMotorToThroat,
    channels,
    personalBridges,
    resonantCollective,
    collectiveOnly,
    natalReinforced,
    natalBase,
    newlyConditionedCenters,
    splitBridge: {
      bridged: splitBridged,
      natalComponents: natalCenterGroups.length,
      compositeComponents,
      bridgingChannels,
    },
    planetaryAnalyses,
  };
}

function getReachable(start: CenterId, adj: Map<CenterId, Set<CenterId>>): Set<CenterId> {
  const visited = new Set<CenterId>([start]);
  const queue: CenterId[] = [start];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const neighbors = adj.get(cur);
    if (!neighbors) continue;
    for (const next of neighbors) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return visited;
}

function getConnectedCenterGroups(
  centers: Set<CenterId>,
  channels: ChannelDef[]
): Set<CenterId>[] {
  const adj = buildAdjacency(channels);
  const visited = new Set<CenterId>();
  const groups: Set<CenterId>[] = [];
  for (const c of centers) {
    if (visited.has(c)) continue;
    const grp = getReachable(c, adj);
    for (const item of grp) visited.add(item);
    groups.push(grp);
  }
  return groups;
}

/**
 * Scans the next `days` days (default 7) in 2-hour intervals to detect
 * opening and closing windows of personal bridge & resonant collective channels.
 */
export function scanUpcomingTransits(
  natal: NatalChart,
  startUtc: Date,
  days = 7,
  stepHours = 2
): ForecastEvent[] {
  const totalSteps = Math.floor((days * 24) / stepHours);
  const stepMs = stepHours * 3_600_000;
  const openMap = new Map<string, ForecastEvent>();
  const finished: ForecastEvent[] = [];

  for (let i = 0; i <= totalSteps; i++) {
    const t = new Date(startUtc.getTime() + i * stepMs);
    const overlay = analyzePersonalTransit(natal, t);
    const activeNow = new Map<string, AnalyzedChannel>();

    for (const ch of [...overlay.personalBridges, ...overlay.resonantCollective]) {
      activeNow.set(ch.channel.id, ch);
    }

    // Close events that are no longer active
    for (const [id, evt] of Array.from(openMap.entries())) {
      if (!activeNow.has(id)) {
        evt.endUtc = t;
        evt.ongoingAtEnd = false;
        finished.push(evt);
        openMap.delete(id);
      }
    }

    // Open or extend events
    for (const [id, ch] of activeNow.entries()) {
      const existing = openMap.get(id);
      const tPlanetsA = ch.transitPlanetsA.map((p) => p.planet);
      const tPlanetsB = ch.transitPlanetsB.map((p) => p.planet);
      const primaryPlanets = Array.from(new Set<PlanetKey>([...tPlanetsA, ...tPlanetsB]));

      const natalGate = ch.natalGateA ? ch.channel.gateA : ch.channel.gateB;
      const transitGate = ch.natalGateA ? ch.channel.gateB : ch.channel.gateA;

      if (existing) {
        existing.endUtc = t;
        existing.primaryTransitPlanets = Array.from(
          new Set<PlanetKey>([...existing.primaryTransitPlanets, ...primaryPlanets])
        );
      } else {
        openMap.set(id, {
          id: `${id}-${t.getTime()}`,
          channel: ch.channel,
          kind: ch.kind === 'personal_bridge' ? 'personal_bridge' : 'personal_resonant_collective',
          startUtc: t,
          endUtc: t,
          ongoingAtStart: i === 0,
          ongoingAtEnd: true,
          primaryTransitPlanets: primaryPlanets,
          transitGate,
          natalGate,
        });
      }
    }
  }

  for (const evt of openMap.values()) {
    evt.ongoingAtEnd = true;
    finished.push(evt);
  }

  return finished.sort((a, b) => {
    // Sort personal_bridge first, then start time
    if (a.startUtc.getTime() !== b.startUtc.getTime()) {
      return a.startUtc.getTime() - b.startUtc.getTime();
    }
    if (a.kind !== b.kind) {
      return a.kind === 'personal_bridge' ? -1 : 1;
    }
    return 0;
  });
}
