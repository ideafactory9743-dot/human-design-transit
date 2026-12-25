import React from 'react';
import { Compass, Sparkles, Zap, Layers, GitMerge } from 'lucide-react';
import {
  AUTHORITIES_KNOWLEDGE,
  CENTERS_KNOWLEDGE,
  CHANNELS_KNOWLEDGE,
  DEFINITION_LABELS_KO,
  PROFILES_KNOWLEDGE,
  TYPES_KNOWLEDGE,
} from '../data/hdKnowledge';
import type { PersonalTransitOverlay } from '../types/hd';

interface ExecutiveBriefingProps {
  overlay: PersonalTransitOverlay;
}

export const ExecutiveBriefing: React.FC<ExecutiveBriefingProps> = ({ overlay }) => {
  const { natal, personalBridges, resonantCollective, newlyConditionedCenters, splitBridge } = overlay;
  const typeInfo = TYPES_KNOWLEDGE[natal.type];
  const authInfo = AUTHORITIES_KNOWLEDGE[natal.authority];
  const profileInfo = PROFILES_KNOWLEDGE[natal.profile];
  const defInfo = DEFINITION_LABELS_KO[natal.definition];

  const sunAct = overlay.transit.activations.find((a) => a.planet === 'Sun');
  const moonAct = overlay.transit.activations.find((a) => a.planet === 'Moon');

  const headline = (() => {
    if (splitBridge.bridged) {
      const chNames = splitBridge.bridgingChannels
        .map((c) => `${c.channel.id}번`)
        .slice(0, 2)
        .join(', ');
      if (splitBridge.compositeComponents === 1) {
        return `분리되었던 내면의 에너지 섬이 ${chNames || '트랜짓'}으로 하나로 완전히 이어지는 날입니다.`;
      }
      return `분리되었던 내면의 에너지 그룹 일부가 ${chNames || '트랜짓'}으로 연결되어 흐름이 한결 부드러워집니다.`;
    }
    if (personalBridges.length > 0) {
      const first = CHANNELS_KNOWLEDGE[personalBridges[0].channel.id];
      return `내 선천 잠재 게이트와 하늘이 맞물려 ‘${first?.name.split(' (')[0] ?? personalBridges[0].channel.id}’ 등 ${personalBridges.length}개의 개인 전자기 채널이 열립니다.`;
    }
    if (resonantCollective.length > 0) {
      return `집단 트랜짓 채널 중 ${resonantCollective.length}개가 내 선천 게이트와 공명하여 직접적인 체감으로 흐릅니다.`;
    }
    return '오늘은 개인 브릿지보다 나 본연의 선천 에너지를 맑게 유지하며 하늘의 배경 리듬을 관찰하기 좋은 날입니다.';
  })();

  return (
    <div className="cosmic-card-highlight rounded-3xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300">
          <Sparkles className="w-4 h-4" />
          오늘의 개인 트랜짓 핵심 브리핑
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          {sunAct && (
            <span className="bg-amber-400/10 border border-amber-400/25 text-amber-200 px-2.5 py-0.5 rounded-full">
              ☉ 태양 {sunAct.gate}.{sunAct.line}
            </span>
          )}
          {moonAct && (
            <span className="bg-sky-400/10 border border-sky-400/25 text-sky-200 px-2.5 py-0.5 rounded-full">
              ☽ 달 {moonAct.gate}.{moonAct.line}
            </span>
          )}
        </div>
      </div>

      <h2 className="font-serif-kr text-xl sm:text-2xl font-bold text-slate-50 leading-snug">
        {headline}
      </h2>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-slate-950/55 border border-amber-400/25 rounded-2xl p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-amber-300 font-medium">
            <Zap className="w-3.5 h-3.5" />
            전자기 브릿지
          </div>
          <div className="text-xl font-bold text-slate-50 mt-1">{personalBridges.length}개</div>
        </div>
        <div className="bg-slate-950/55 border border-teal-400/25 rounded-2xl p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-teal-300 font-medium">
            <Compass className="w-3.5 h-3.5" />
            공명 집단 채널
          </div>
          <div className="text-xl font-bold text-slate-50 mt-1">{resonantCollective.length}개</div>
        </div>
        <div className="bg-slate-950/55 border border-slate-700/70 rounded-2xl p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-medium">
            <Layers className="w-3.5 h-3.5" />
            일시 정의 센터
          </div>
          <div className="text-xl font-bold text-slate-50 mt-1">
            {newlyConditionedCenters.length}개
          </div>
        </div>
        <div className="bg-slate-950/55 border border-purple-400/25 rounded-2xl p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-purple-300 font-medium">
            <GitMerge className="w-3.5 h-3.5" />
            분리 정의 연결
          </div>
          <div className="text-base font-bold text-slate-50 mt-1.5">
            {natal.componentCount < 2
              ? '해당 없음'
              : splitBridge.bridged
              ? '연결됨 ✨'
              : '분리 유지'}
          </div>
        </div>
      </div>

      {/* Type & Authority Personal Advice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        <div className="bg-slate-900/65 border border-slate-800/80 rounded-2xl p-4 space-y-1.5">
          <div className="text-xs font-semibold text-teal-200 flex items-center justify-between">
            <span>{typeInfo.ko} · 전략 원칙</span>
            <span className="text-[11px] text-slate-400 font-normal">
              프로파일 {natal.profile} {profileInfo ? `(${profileInfo.name})` : ''}
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{typeInfo.transitPrinciple}</p>
        </div>

        <div className="bg-slate-900/65 border border-slate-800/80 rounded-2xl p-4 space-y-1.5">
          <div className="text-xs font-semibold text-amber-200 flex items-center justify-between">
            <span>{authInfo.ko}</span>
            <span className="text-[11px] text-slate-400 font-normal">{defInfo.ko}</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{authInfo.transitAdvice}</p>
        </div>
      </div>

      {newlyConditionedCenters.length > 0 && (
        <div className="text-xs text-slate-300 bg-teal-950/35 border border-teal-400/20 rounded-xl px-3.5 py-2.5">
          <span className="text-teal-300 font-semibold mr-1.5">오늘 일시적으로 켜진 센터:</span>
          {newlyConditionedCenters.map((c) => CENTERS_KNOWLEDGE[c.center].ko).join(', ')}
        </div>
      )}
    </div>
  );
};
