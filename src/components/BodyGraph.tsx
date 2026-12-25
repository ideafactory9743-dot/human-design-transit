import React, { useState } from 'react';
import { CENTERS_KNOWLEDGE, CHANNELS_KNOWLEDGE } from '../data/hdKnowledge';
import { CENTERS, CHANNELS, PLANET_META, PLANET_ORDER } from '../data/hdStructure';
import type { CenterId, ChannelDef, PersonalTransitOverlay, PlanetActivation } from '../types/hd';

export type ViewLayerMode = 'composite' | 'natal' | 'transit';

interface BodyGraphProps {
  overlay: PersonalTransitOverlay;
  onSelectCenter: (center: CenterId) => void;
  onSelectChannel: (channel: ChannelDef) => void;
  onSelectGate?: (gate: number) => void;
}

const CENTER_FILL_DEFINED: Record<CenterId, string> = {
  Head: '#EAB308',
  Ajna: '#10B981',
  Throat: '#B45309',
  G: '#F59E0B',
  Heart: '#E11D48',
  Spleen: '#8B5CF6',
  SolarPlexus: '#D97706',
  Sacral: '#DC2626',
  Root: '#92400E',
};

function makeHalfPath(
  from: [number, number],
  to: [number, number],
  ctrl?: [number, number]
): string {
  if (ctrl) {
    return `M ${from[0]} ${from[1]} Q ${ctrl[0]} ${ctrl[1]} ${to[0]} ${to[1]}`;
  }
  return `M ${from[0]} ${from[1]} L ${to[0]} ${to[1]}`;
}

function makeFullPath(ch: ChannelDef): string {
  const seg1 = ch.qA
    ? `Q ${ch.qA[0]} ${ch.qA[1]} ${ch.pMid[0]} ${ch.pMid[1]}`
    : `L ${ch.pMid[0]} ${ch.pMid[1]}`;
  const seg2 = ch.qB
    ? `Q ${ch.qB[0]} ${ch.qB[1]} ${ch.pB[0]} ${ch.pB[1]}`
    : `L ${ch.pB[0]} ${ch.pB[1]}`;
  return `M ${ch.pA[0]} ${ch.pA[1]} ${seg1} ${seg2}`;
}

export const BodyGraph: React.FC<BodyGraphProps> = ({
  overlay,
  onSelectCenter,
  onSelectChannel,
}) => {
  const [mode, setMode] = useState<ViewLayerMode>('composite');

  const pGateSet = new Set(overlay.natal.personalityGates);
  const dGateSet = new Set(overlay.natal.designGates);
  const tGateSet = new Set(overlay.transit.transitGates);

  const natalCenterSet = new Set(overlay.natal.definedCenters);
  const transitCenterSet = new Set(overlay.transit.collectiveDefinedCenters);
  const compositeCenterSet = new Set(overlay.compositeDefinedCenters);

  const personalBridgeIds = new Set(overlay.personalBridges.map((c) => c.channel.id));
  const resonantCollectiveIds = new Set(overlay.resonantCollective.map((c) => c.channel.id));

  /**
   * Renders a half-channel using pure solid HEX strokes and dashed overlays.
   * This avoids SVG `objectBoundingBox` gradient collapse on perfectly vertical (dx=0)
   * or horizontal (dy=0) channel segments such as 15-5, 2-14, 17-62, 6-59, etc.
   */
  const renderHalfChannel = (pathD: string, gate: number, keySuffix: string) => {
    const hasP = mode !== 'transit' && pGateSet.has(gate);
    const hasD = mode !== 'transit' && dGateSet.has(gate);
    const hasT = mode !== 'natal' && tGateSet.has(gate);

    const colors: string[] = [];
    if (hasP) colors.push('#F8FAFC');
    if (hasD) colors.push('#F43F5E');
    if (hasT) colors.push('#2DD4BF');

    if (colors.length === 0) {
      return (
        <path
          key={keySuffix}
          d={pathD}
          fill="none"
          stroke="rgba(148, 163, 184, 0.16)"
          strokeWidth={2.6}
          strokeLinecap="round"
          className="transition-all duration-300 group-hover:brightness-125"
        />
      );
    }

    if (colors.length === 1) {
      return (
        <path
          key={keySuffix}
          d={pathD}
          fill="none"
          stroke={colors[0]}
          strokeWidth={4.8}
          strokeLinecap="round"
          className="transition-all duration-300 group-hover:brightness-125"
        />
      );
    }

    if (colors.length === 2) {
      return (
        <g key={keySuffix} className="transition-all duration-300 group-hover:brightness-125">
          <path
            d={pathD}
            fill="none"
            stroke={colors[0]}
            strokeWidth={4.8}
            strokeLinecap="round"
          />
          <path
            d={pathD}
            fill="none"
            stroke={colors[1]}
            strokeWidth={4.8}
            strokeLinecap="butt"
            strokeDasharray="5 5"
          />
        </g>
      );
    }

    // All 3 sources (Personality + Design + Transit)
    return (
      <g key={keySuffix} className="transition-all duration-300 group-hover:brightness-125">
        <path
          d={pathD}
          fill="none"
          stroke={colors[0]}
          strokeWidth={4.8}
          strokeLinecap="round"
        />
        <path
          d={pathD}
          fill="none"
          stroke={colors[1]}
          strokeWidth={4.8}
          strokeLinecap="butt"
          strokeDasharray="4 8"
        />
        <path
          d={pathD}
          fill="none"
          stroke={colors[2]}
          strokeWidth={4.8}
          strokeLinecap="butt"
          strokeDasharray="4 8"
          strokeDashoffset={-4}
        />
      </g>
    );
  };

  const getCenterStyle = (id: CenterId) => {
    const isNatal = natalCenterSet.has(id);
    const isTransit = transitCenterSet.has(id);
    const isComposite = compositeCenterSet.has(id);

    if (mode === 'natal') {
      return isNatal
        ? { fill: CENTER_FILL_DEFINED[id], stroke: '#F8FAFC', fillOpacity: 0.86, dashed: false, glow: false }
        : { fill: '#111827', stroke: 'rgba(148,163,184,0.4)', fillOpacity: 0.85, dashed: false, glow: false };
    }
    if (mode === 'transit') {
      return isTransit
        ? { fill: '#0F766E', stroke: '#5EEAD4', fillOpacity: 0.85, dashed: false, glow: true }
        : { fill: '#111827', stroke: 'rgba(148,163,184,0.35)', fillOpacity: 0.8, dashed: false, glow: false };
    }
    // Composite mode
    if (isNatal) {
      return { fill: CENTER_FILL_DEFINED[id], stroke: '#F8FAFC', fillOpacity: 0.86, dashed: false, glow: false };
    }
    if (isComposite) {
      return { fill: '#0D9488', stroke: '#5EEAD4', fillOpacity: 0.52, dashed: true, glow: true };
    }
    return { fill: '#0F1524', stroke: 'rgba(148,163,184,0.35)', fillOpacity: 0.85, dashed: false, glow: false };
  };

  const renderCenterShape = (id: CenterId) => {
    const st = getCenterStyle(id);
    const commonProps = {
      fill: st.fill,
      fillOpacity: st.fillOpacity,
      stroke: st.stroke,
      strokeWidth: st.glow ? 2.4 : 1.7,
      strokeDasharray: st.dashed ? '5 3' : undefined,
      filter: st.glow ? 'url(#mint-glow)' : undefined,
      className: 'cursor-pointer transition-all duration-300 hover:brightness-125',
      onClick: () => onSelectCenter(id),
    };
    const c = CENTERS[id];

    const label = (
      <text
        x={c.cx}
        y={id === 'Head' ? 62 : id === 'Ajna' ? 128 : id === 'Heart' ? 384 : c.cy + 4}
        textAnchor="middle"
        className="pointer-events-none select-none fill-slate-100/95 text-[9.5px] font-semibold tracking-tight"
        style={{ textShadow: '0 1px 3px rgba(0,0,0,0.85)' }}
      >
        {CENTERS_KNOWLEDGE[id].ko.replace(' 센터', '').replace(' (감정)', '')}
      </text>
    );

    let shape: React.ReactNode;
    switch (id) {
      case 'Head':
        shape = <polygon points="210,18 174,78 246,78" strokeLinejoin="round" {...commonProps} />;
        break;
      case 'Ajna':
        shape = <polygon points="174,104 246,104 210,168" strokeLinejoin="round" {...commonProps} />;
        break;
      case 'Throat':
        shape = <rect x={176} y={194} width={68} height={68} rx={10} {...commonProps} />;
        break;
      case 'G':
        shape = <polygon points="210,294 252,336 210,378 168,336" strokeLinejoin="round" {...commonProps} />;
        break;
      case 'Heart':
        shape = <polygon points="292,348 264,396 320,396" strokeLinejoin="round" {...commonProps} />;
        break;
      case 'Spleen':
        shape = <polygon points="42,406 114,446 42,486" strokeLinejoin="round" {...commonProps} />;
        break;
      case 'SolarPlexus':
        shape = <polygon points="378,406 306,446 378,486" strokeLinejoin="round" {...commonProps} />;
        break;
      case 'Sacral':
        shape = <rect x={176} y={422} width={68} height={68} rx={10} {...commonProps} />;
        break;
      case 'Root':
        shape = <rect x={176} y={528} width={68} height={68} rx={10} {...commonProps} />;
        break;
    }

    return (
      <g key={id}>
        {shape}
        {label}
      </g>
    );
  };

  const renderActivationRow = (act: PlanetActivation, colorClass: string, alignRight = false) => {
    const meta = PLANET_META[act.planet];
    return (
      <div
        key={`${act.source}-${act.planet}`}
        className={`flex items-center gap-1.5 text-[11px] font-mono tabular-nums py-0.5 ${
          alignRight ? 'justify-end' : 'justify-start'
        }`}
        title={`${meta.ko} · 게이트 ${act.gate}.${act.line}${act.isRetrograde ? ' (역행)' : ''}`}
      >
        {alignRight ? (
          <>
            <span className={`${colorClass} font-semibold`}>
              {act.gate}.{act.line}
              {act.isRetrograde && <span className="text-[9px] ml-0.5 opacity-80">R</span>}
            </span>
            <span className="text-slate-400 text-xs w-4 text-center">{meta.symbol}</span>
          </>
        ) : (
          <>
            <span className="text-slate-400 text-xs w-4 text-center">{meta.symbol}</span>
            <span className={`${colorClass} font-semibold`}>
              {act.gate}.{act.line}
              {act.isRetrograde && <span className="text-[9px] ml-0.5 opacity-80">R</span>}
            </span>
          </>
        )}
      </div>
    );
  };

  const getByOrder = (list: PlanetActivation[]) =>
    PLANET_ORDER.map((k) => list.find((a) => a.planet === k)!).filter(Boolean);

  return (
    <div className="cosmic-card rounded-3xl p-4 sm:p-5 flex flex-col">
      {/* View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="inline-flex bg-slate-900/90 border border-slate-800 rounded-xl p-1 text-xs">
          {[
            { id: 'composite' as const, label: '합성 트랜짓' },
            { id: 'natal' as const, label: '내 선천' },
            { id: 'transit' as const, label: '현재 하늘' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                mode === tab.id
                  ? 'bg-teal-400/20 text-teal-200 border border-teal-400/35'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-slate-400">센터나 채널을 클릭해 상세 해설 보기</span>
      </div>

      {/* BodyGraph + Symmetric Planetary Columns */}
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-1 sm:gap-2">
        {/* Left: Design (Red) or Transit (Mint) */}
        <div className="flex flex-col gap-3">
          {mode !== 'transit' ? (
            <div className="bg-rose-500/8 border border-rose-500/20 rounded-xl px-2 py-2">
              <div className="text-[9px] font-semibold text-rose-300 text-center mb-1 tracking-wide">
                무의식
              </div>
              {getByOrder(overlay.natal.design).map((a) =>
                renderActivationRow(a, 'text-rose-300')
              )}
            </div>
          ) : (
            <div className="bg-teal-500/10 border border-teal-400/25 rounded-xl px-2 py-2">
              <div className="text-[9px] font-semibold text-teal-300 text-center mb-1 tracking-wide">
                트랜짓
              </div>
              {getByOrder(overlay.transit.activations).map((a) =>
                renderActivationRow(a, 'text-teal-300')
              )}
            </div>
          )}
        </div>

        {/* Center SVG BodyGraph */}
        <div className="w-full max-w-[340px] mx-auto">
          <svg
            viewBox="0 0 420 618"
            className="w-full h-auto overflow-visible select-none"
            role="img"
            aria-label="휴먼디자인 개인 트랜짓 바디그래프"
          >
            <defs>
              <filter
                id="mint-glow"
                filterUnits="userSpaceOnUse"
                x="-40"
                y="-40"
                width="500"
                height="700"
              >
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter
                id="gold-glow"
                filterUnits="userSpaceOnUse"
                x="-40"
                y="-40"
                width="500"
                height="700"
              >
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Channels Layer */}
            <g>
              {CHANNELS.map((ch) => {
                const pathA = makeHalfPath(ch.pA, ch.pMid, ch.qA);
                const pathB = makeHalfPath(ch.pMid, ch.pB, ch.qB);
                const fullPath = makeFullPath(ch);
                const isPersonalBridge = mode === 'composite' && personalBridgeIds.has(ch.id);
                const isResonant = mode === 'composite' && resonantCollectiveIds.has(ch.id);
                const info = CHANNELS_KNOWLEDGE[ch.id];

                return (
                  <g
                    key={ch.id}
                    className="cursor-pointer group"
                    onClick={() => onSelectChannel(ch)}
                  >
                    <title>
                      {ch.id} {info?.name ?? ''}
                      {isPersonalBridge ? ' [⚡ 나만의 전자기 브릿지]' : ''}
                    </title>
                    {/* Wide transparent hit area */}
                    <path d={fullPath} fill="none" stroke="transparent" strokeWidth={14} />

                    {/* Highlight halo for personal bridge / resonant */}
                    {(isPersonalBridge || isResonant) && (
                      <path
                        d={fullPath}
                        fill="none"
                        stroke={isPersonalBridge ? '#FBBF24' : '#2DD4BF'}
                        strokeWidth={9}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity={isPersonalBridge ? 0.4 : 0.28}
                        filter={isPersonalBridge ? 'url(#gold-glow)' : 'url(#mint-glow)'}
                      />
                    )}

                    {/* Half A (gateA) */}
                    {renderHalfChannel(pathA, ch.gateA, `${ch.id}-A`)}
                    {/* Half B (gateB) */}
                    {renderHalfChannel(pathB, ch.gateB, `${ch.id}-B`)}
                  </g>
                );
              })}
            </g>

            {/* Centers Layer */}
            <g>
              {(
                ['Head', 'Ajna', 'Throat', 'G', 'Heart', 'Spleen', 'SolarPlexus', 'Sacral', 'Root'] as CenterId[]
              ).map(renderCenterShape)}
            </g>
          </svg>
        </div>

        {/* Right: Personality (Ivory) */}
        <div className="flex flex-col gap-3">
          {mode !== 'transit' && (
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl px-2 py-2">
              <div className="text-[9px] font-semibold text-slate-200 text-center mb-1 tracking-wide">
                의식
              </div>
              {getByOrder(overlay.natal.personality).map((a) =>
                renderActivationRow(a, 'text-slate-100', true)
              )}
            </div>
          )}
        </div>
      </div>

      {/* All 13 Current Sky Transit Activations Strip (no truncation) */}
      {mode === 'composite' && (
        <div className="mt-4 bg-teal-500/8 border border-teal-400/20 rounded-2xl p-3">
          <div className="text-[10px] font-semibold text-teal-300 mb-2 flex items-center justify-between">
            <span>현재 하늘 트랜짓 13천체</span>
            <span className="text-slate-400 font-normal">R = 역행</span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
            {getByOrder(overlay.transit.activations).map((act) => {
              const meta = PLANET_META[act.planet];
              return (
                <div
                  key={act.planet}
                  title={`${meta.ko} · 게이트 ${act.gate}.${act.line}${act.isRetrograde ? ' (역행)' : ''}`}
                  className="flex items-center justify-between gap-1 bg-slate-950/60 border border-slate-800/80 rounded-lg px-2 py-1 text-[10px] font-mono tabular-nums"
                >
                  <span className="text-slate-400">{meta.symbol}</span>
                  <span className="text-teal-200 font-semibold">
                    {act.gate}.{act.line}
                    {act.isRetrograde && <span className="text-amber-300 text-[8px] ml-0.5">R</span>}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-100" />
          선천 의식
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          선천 무의식
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
          현재 트랜짓
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
          전자기 브릿지
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm border border-dashed border-teal-300 bg-teal-500/40" />
          일시 정의 센터
        </span>
      </div>
    </div>
  );
};
