import React from 'react';
import { Globe, Sparkles, Zap, CheckCircle2 } from 'lucide-react';
import { CENTERS_KNOWLEDGE, CHANNELS_KNOWLEDGE } from '../data/hdKnowledge';
import { PLANET_META } from '../data/hdStructure';
import type { AnalyzedChannel, ChannelDef, PersonalTransitOverlay, PlanetActivation } from '../types/hd';

interface ActiveChannelsSectionProps {
  overlay: PersonalTransitOverlay;
  onSelectChannel: (channel: ChannelDef) => void;
}

function formatPlanetBadges(list: PlanetActivation[], isNatal: boolean) {
  return list.map((p) => {
    const meta = PLANET_META[p.planet];
    const sourceLabel = isNatal ? (p.source === 'personality' ? '의식' : '무의식') : '트랜짓';
    const color = isNatal
      ? p.source === 'personality'
        ? 'bg-slate-100/10 text-slate-100 border-slate-300/25'
        : 'bg-rose-500/15 text-rose-200 border-rose-400/30'
      : 'bg-teal-400/15 text-teal-200 border-teal-400/35';
    return (
      <span
        key={`${p.source}-${p.planet}-${p.gate}`}
        className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border ${color}`}
      >
        <span>{meta.symbol}</span>
        <span>
          {sourceLabel} {meta.ko} {p.gate}.{p.line}
        </span>
      </span>
    );
  });
}

const ChannelCard: React.FC<{
  item: AnalyzedChannel;
  onSelect: () => void;
}> = ({ item, onSelect }) => {
  const info = CHANNELS_KNOWLEDGE[item.channel.id];
  const isBridge = item.kind === 'personal_bridge';
  const isResonant = item.kind === 'personal_resonant_collective';
  const isCollective = item.kind === 'collective_only';

  const cardClass = isBridge
    ? 'cosmic-card-gold'
    : isResonant
    ? 'cosmic-card-highlight'
    : 'cosmic-card';

  const badge = isBridge ? (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-400/15 text-amber-200 border border-amber-400/35 px-2.5 py-0.5 rounded-full">
      <Zap className="w-3 h-3" /> 나만의 전자기 브릿지
    </span>
  ) : isResonant ? (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-teal-400/15 text-teal-200 border border-teal-400/35 px-2.5 py-0.5 rounded-full">
      <Sparkles className="w-3 h-3" /> 내 게이트와 공명하는 집단 채널
    </span>
  ) : isCollective ? (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-700/60 text-slate-300 border border-slate-600/70 px-2.5 py-0.5 rounded-full">
      <Globe className="w-3 h-3" /> 순수 집단 배경장
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-rose-500/15 text-rose-200 border border-rose-400/30 px-2.5 py-0.5 rounded-full">
      <CheckCircle2 className="w-3 h-3" /> 내 선천 채널 증폭 강화
    </span>
  );

  return (
    <div
      onClick={onSelect}
      className={`${cardClass} rounded-2xl p-5 space-y-3.5 cursor-pointer hover:brightness-110 transition`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            {badge}
            {item.bridgesSplit && (
              <span className="text-[11px] font-semibold bg-purple-500/20 text-purple-200 border border-purple-400/35 px-2.5 py-0.5 rounded-full">
                분리 정의 연결 다리
              </span>
            )}
          </div>
          <h4 className="text-base sm:text-lg font-bold text-slate-50">
            <span className="font-mono text-teal-300 mr-1.5">{item.channel.id}</span>
            {info?.name}
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            {CENTERS_KNOWLEDGE[item.channel.centerA].ko} ↔ {CENTERS_KNOWLEDGE[item.channel.centerB].ko}
            {info ? ` · ${info.circuit}` : ''}
          </p>
        </div>
      </div>

      {/* Activation Sources */}
      <div className="flex flex-wrap gap-1.5">
        {formatPlanetBadges(item.natalPlanetsA, true)}
        {formatPlanetBadges(item.natalPlanetsB, true)}
        {formatPlanetBadges(item.transitPlanetsA, false)}
        {formatPlanetBadges(item.transitPlanetsB, false)}
      </div>

      {info && (
        <div className="space-y-2 text-xs sm:text-sm text-slate-200/95 leading-relaxed">
          <p>
            {isBridge || isResonant || item.kind === 'natal_reinforced'
              ? info.personalReading
              : info.collectiveReading}
          </p>
          <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl px-3.5 py-2.5 text-xs text-teal-100/90">
            <strong className="text-teal-300 mr-1.5">실천 가이드:</strong>
            {info.actionTip}
          </div>
        </div>
      )}

      {item.bridgedCenterNewlyDefined.length > 0 && (
        <div className="text-[11px] text-amber-200/90 pt-0.5">
          ※ 이 채널로 인해 평소 미정의였던{' '}
          <strong>
            {item.bridgedCenterNewlyDefined.map((c) => CENTERS_KNOWLEDGE[c].ko).join(', ')}
          </strong>
          가 일시적으로 정의(조건화)됩니다.
        </div>
      )}
    </div>
  );
};

export const ActiveChannelsSection: React.FC<ActiveChannelsSectionProps> = ({
  overlay,
  onSelectChannel,
}) => {
  const { personalBridges, resonantCollective, collectiveOnly, natalReinforced } = overlay;
  const hasAnyTransitChannel =
    personalBridges.length > 0 ||
    resonantCollective.length > 0 ||
    collectiveOnly.length > 0 ||
    natalReinforced.length > 0;

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-2">
        <div>
          <h3 className="font-serif-kr text-xl font-bold text-slate-50">
            오늘 나에게 열리는 채널 해설
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            선천 잠재 게이트와 현재 하늘 행성이 만나 만드는 고유한 전자기 회로입니다.
          </p>
        </div>
      </div>

      {!hasAnyTransitChannel && (
        <div className="cosmic-card rounded-2xl p-6 text-sm text-slate-300">
          현재 시각에는 새로 완성되는 트랜짓 채널이 없습니다. 아래의 13개 행성별 관문 해설과 향후 7일 예보를 확인해 보세요.
        </div>
      )}

      {personalBridges.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs font-semibold text-amber-300 tracking-wide">
            ⚡ 오직 내 차트 기준으로 완성되는 전자기 브릿지 ({personalBridges.length})
          </div>
          {personalBridges.map((item) => (
            <ChannelCard
              key={item.channel.id}
              item={item}
              onSelect={() => onSelectChannel(item.channel)}
            />
          ))}
        </div>
      )}

      {resonantCollective.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs font-semibold text-teal-300 tracking-wide">
            ⚡+🌐 하늘이 만든 채널 중 내 게이트와 직접 공명 ({resonantCollective.length})
          </div>
          {resonantCollective.map((item) => (
            <ChannelCard
              key={item.channel.id}
              item={item}
              onSelect={() => onSelectChannel(item.channel)}
            />
          ))}
        </div>
      )}

      {natalReinforced.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs font-semibold text-rose-300 tracking-wide">
            ✦ 내 선천 재능 채널을 오늘 트랜짓이 증폭 강화 ({natalReinforced.length})
          </div>
          {natalReinforced.map((item) => (
            <ChannelCard
              key={item.channel.id}
              item={item}
              onSelect={() => onSelectChannel(item.channel)}
            />
          ))}
        </div>
      )}

      {collectiveOnly.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-400 tracking-wide">
            🌐 순수 집단 배경장 채널 ({collectiveOnly.length})
          </div>
          {collectiveOnly.map((item) => (
            <ChannelCard
              key={item.channel.id}
              item={item}
              onSelect={() => onSelectChannel(item.channel)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
