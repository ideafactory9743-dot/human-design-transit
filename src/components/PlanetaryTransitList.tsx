import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, Zap, Globe, CircleDot } from 'lucide-react';
import {
  CENTERS_KNOWLEDGE,
  CHANNELS_KNOWLEDGE,
  GATES_KNOWLEDGE,
  LINES_KNOWLEDGE,
} from '../data/hdKnowledge';
import { PLANET_META } from '../data/hdStructure';
import type { PersonalTransitOverlay, PlanetaryTransitAnalysis } from '../types/hd';

interface PlanetaryTransitListProps {
  overlay: PersonalTransitOverlay;
}

const TIER_LABELS: Record<'core' | 'daily' | 'backdrop', { title: string; desc: string }> = {
  core: {
    title: '핵심 테마 (태양 · 지구 · 남/북교점)',
    desc: '오늘 에너지의 약 70% 이상과 중기 환경 방향을 결정짓는 축입니다.',
  },
  daily: {
    title: '일상 트리거 (달 · 수성 · 금성 · 화성)',
    desc: '하루 사이의 기분 변화, 대화 주제, 관계 감각, 실행 압력을 만듭니다.',
  },
  backdrop: {
    title: '장기 배경 (목성 · 토성 · 천왕성 · 해왕성 · 명왕성)',
    desc: '몇 개월~수년에 걸쳐 개인과 시대의 큰 흐름을 형성하는 배경입니다.',
  },
};

const PlanetCard: React.FC<{ item: PlanetaryTransitAnalysis; defaultOpen?: boolean }> = ({
  item,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const { activation } = item;
  const meta = PLANET_META[activation.planet];
  const gateInfo = GATES_KNOWLEDGE[activation.gate];
  const lineInfo = LINES_KNOWLEDGE[activation.line];
  const centerInfo = CENTERS_KNOWLEDGE[item.center];

  const badge = (() => {
    switch (item.interactionType) {
      case 'bridge':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-amber-400/15 text-amber-200 border border-amber-400/35 px-2 py-0.5 rounded-full">
            <Zap className="w-2.5 h-2.5" /> 개인 브릿지 완성
          </span>
        );
      case 'harmonic_return':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-rose-500/15 text-rose-200 border border-rose-400/30 px-2 py-0.5 rounded-full">
            <Sparkles className="w-2.5 h-2.5" /> 내 게이트 공명
          </span>
        );
      case 'collective_channel':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-teal-400/15 text-teal-200 border border-teal-400/30 px-2 py-0.5 rounded-full">
            <Globe className="w-2.5 h-2.5" /> 집단 채널 형성
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] bg-slate-800 text-slate-400 border border-slate-700 px-2 py-0.5 rounded-full">
            <CircleDot className="w-2.5 h-2.5" />
            {item.isCenterNatalDefined ? '정의 센터 자극' : '미정의 센터 자극'}
          </span>
        );
    }
  })();

  return (
    <div
      className={`rounded-2xl border transition ${
        item.interactionType === 'bridge'
          ? 'bg-amber-950/20 border-amber-400/30'
          : item.interactionType === 'harmonic_return'
          ? 'bg-rose-950/15 border-rose-400/25'
          : 'bg-slate-900/55 border-slate-800/80'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-slate-950/70 border border-slate-700/70 flex items-center justify-center text-lg text-teal-200 shrink-0">
            {meta.symbol}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-100">{meta.ko}</span>
              <span className="text-xs font-mono font-semibold text-teal-300">
                {activation.gate}.{activation.line}
                {activation.isRetrograde && <span className="text-amber-300 ml-0.5">R</span>}
              </span>
              {badge}
            </div>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              {gateInfo?.name} · {activation.zodiacSign} {activation.zodiacDegree.toFixed(1)}° ·{' '}
              {centerInfo.ko}
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
        )}
      </button>

      {open && gateInfo && lineInfo && (
        <div className="px-4 pb-4 pt-1 border-t border-slate-800/70 space-y-2.5 text-xs leading-relaxed">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            <span>주역: {gateInfo.iching}</span>
            <span>·</span>
            <span>키워드: {gateInfo.keynote}</span>
            <span>·</span>
            <span>{meta.role}</span>
          </div>

          <p className="text-slate-200">{gateInfo.transitMeaning}</p>

          <p className="text-slate-300 bg-slate-950/50 rounded-xl px-3 py-2 border border-slate-800/70">
            <strong className="text-teal-300 mr-1">{lineInfo.name}:</strong>
            {lineInfo.transitNuance}
          </p>

          {item.bridgedChannels.length > 0 && (
            <div className="bg-amber-400/10 border border-amber-400/25 rounded-xl px-3 py-2 text-amber-100">
              <strong className="text-amber-300 mr-1">내 차트와 연결:</strong>
              {item.bridgedChannels
                .map(
                  (b) =>
                    `${b.channel.id}번(${CHANNELS_KNOWLEDGE[b.channel.id]?.name.split(' (')[0]}) — 내 선천 ${b.natalPartners
                      .map((p) => `${p.source === 'personality' ? '의식' : '무의식'} ${PLANET_META[p.planet].ko}(${p.gate}.${p.line})`)
                      .join(', ')}와 맞물림`
                )
                .join(' / ')}
            </div>
          )}

          {item.harmonicNatalMatches.length > 0 && (
            <div className="bg-rose-500/10 border border-rose-400/25 rounded-xl px-3 py-2 text-rose-100">
              <strong className="text-rose-300 mr-1">선천 공명 리턴:</strong>
              이미 가지고 계신 선천{' '}
              {item.harmonicNatalMatches
                .map((m) => `${m.source === 'personality' ? '의식' : '무의식'} ${PLANET_META[m.planet].ko}(${m.gate}.${m.line})`)
                .join(', ')}
              과 정확히 같은 관문을 통과하며 해당 재능을 강하게 깨웁니다.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
            <p className="text-teal-200/90 bg-teal-950/30 rounded-lg px-3 py-2">
              <strong className="block text-[10px] text-teal-400 mb-0.5">실천 포인트</strong>
              {gateInfo.personalTouch}
            </p>
            <p className="text-slate-300 bg-slate-950/45 rounded-lg px-3 py-2">
              <strong className="block text-[10px] text-rose-300 mb-0.5">주의할 그림자</strong>
              {gateInfo.shadow}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export const PlanetaryTransitList: React.FC<PlanetaryTransitListProps> = ({ overlay }) => {
  const tiers: ('core' | 'daily' | 'backdrop')[] = ['core', 'daily', 'backdrop'];

  return (
    <section className="space-y-6">
      <div>
        <h3 className="font-serif-kr text-xl font-bold text-slate-50">
          13개 트랜짓 행성별 상세 해설
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          각 행성을 클릭하면 게이트 해설, 효(Line)의 행동 방식, 내 차트와의 연결 여부를 자세히 볼 수 있습니다.
        </p>
      </div>

      {tiers.map((tier) => {
        const items = overlay.planetaryAnalyses.filter((a) => a.tier === tier);
        return (
          <div key={tier} className="space-y-2.5">
            <div>
              <h4 className="text-sm font-semibold text-teal-200">{TIER_LABELS[tier].title}</h4>
              <p className="text-[11px] text-slate-400">{TIER_LABELS[tier].desc}</p>
            </div>
            <div className="space-y-2">
              {items.map((item) => (
                <PlanetCard
                  key={item.activation.planet}
                  item={item}
                  defaultOpen={tier === 'core' && item.activation.planet === 'Sun'}
                />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
};
