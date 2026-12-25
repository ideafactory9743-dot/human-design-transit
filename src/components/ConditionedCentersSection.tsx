import React from 'react';
import { AlertCircle, Flame, HeartPulse, ShieldAlert, GitMerge } from 'lucide-react';
import { CENTERS_KNOWLEDGE } from '../data/hdKnowledge';
import type { CenterId, PersonalTransitOverlay } from '../types/hd';

interface ConditionedCentersSectionProps {
  overlay: PersonalTransitOverlay;
  onSelectCenter: (center: CenterId) => void;
}

export const ConditionedCentersSection: React.FC<ConditionedCentersSectionProps> = ({
  overlay,
  onSelectCenter,
}) => {
  const { newlyConditionedCenters, splitBridge, motorToThroatNewlyConnected, natal } = overlay;

  const hasAlerts =
    newlyConditionedCenters.length > 0 || splitBridge.bridged || motorToThroatNewlyConnected;

  return (
    <section className="space-y-4">
      <div>
        <h3 className="font-serif-kr text-xl font-bold text-slate-50">
          일시 정의(조건화)되는 센터 & 비자아 주의보
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          선천적으로 비어 있던(흰색) 센터가 트랜짓으로 일시 채워질 때의 체감과 주의점입니다.
        </p>
      </div>

      {!hasAlerts && (
        <div className="cosmic-card rounded-2xl p-5 text-sm text-slate-300">
          현재 시각에는 새로 일시 정의되는 센터가 없습니다. 본래의 선천 정의 구조가 그대로 유지되고 있습니다.
        </div>
      )}

      {/* Special Dynamic Alerts */}
      {splitBridge.bridged && (
        <div className="rounded-2xl bg-purple-500/12 border border-purple-400/35 p-4 flex items-start gap-3">
          <GitMerge className="w-5 h-5 text-purple-300 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-1">
            <p className="font-bold text-purple-200">
              분리 정의 브릿지 연결 달성! ({splitBridge.natalComponents}개 섬 → {splitBridge.compositeComponents}개 그룹)
            </p>
            <p className="text-slate-300 leading-relaxed">
              평소 서로 떨어져 있던 내 안의 에너지 그룹이 트랜짓(
              {splitBridge.bridgingChannels.map((c) => `${c.channel.id}`).join(', ') || '연결 채널'}
              ) 덕분에 하나로 이어집니다. 생각이 훨씬 부드럽게 순환하고 "오늘은 뭔가 다 제자리에 맞는 느낌!"을 체험하기 쉽습니다.
              다만 트랜짓이 지나가면 다시 본래의 분리 리듬으로 돌아오므로 중요한 약속은 차분히 조율하세요.
            </p>
          </div>
        </div>
      )}

      {motorToThroatNewlyConnected && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-4 flex items-start gap-3">
          <Flame className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-1">
            <p className="font-bold text-amber-200">목 센터 동력 연결 · 임시 매니페스팅 가속 주의</p>
            <p className="text-slate-300 leading-relaxed">
              선천적으로 목 센터가 동력 센터와 직접 연결되어 있지 않지만, 현재 트랜짓이 임시 다리를 놓았습니다.
              갑자기 말하고 싶고, 바로 시작하고, 추진하고 싶어지는 강한 가속감이 들 수 있습니다. 본래{' '}
              <strong className="text-amber-100">{natal.type}</strong>의 전략을 잊지 마세요.
            </p>
          </div>
        </div>
      )}

      {/* Conditioned Center Cards */}
      {newlyConditionedCenters.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {newlyConditionedCenters.map((item) => {
            const info = CENTERS_KNOWLEDGE[item.center];
            const isCritical = item.isSacralWarning || item.isEmotionalWarning;
            return (
              <div
                key={item.center}
                onClick={() => onSelectCenter(item.center)}
                className={`rounded-2xl p-4 space-y-2.5 cursor-pointer transition hover:brightness-110 border ${
                  item.isSacralWarning
                    ? 'bg-rose-500/10 border-rose-400/35'
                    : item.isEmotionalWarning
                    ? 'bg-amber-500/10 border-amber-400/35'
                    : 'bg-teal-950/35 border-teal-400/25'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-50">
                      {item.isSacralWarning ? (
                        <HeartPulse className="w-4 h-4 text-rose-300" />
                      ) : item.isEmotionalWarning ? (
                        <ShieldAlert className="w-4 h-4 text-amber-300" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-teal-300" />
                      )}
                      {info.ko}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      원인 채널: {item.causedByChannels.map((c) => c.channel.id).join(', ')}
                      {item.hasPersonalBridge ? ' (개인 브릿지 포함)' : ' (집단 채널)'}
                    </p>
                  </div>
                  {isCritical && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        item.isSacralWarning
                          ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                          : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                      }`}
                    >
                      {item.isSacralWarning ? '번아웃 주의' : '감정 파도 주의'}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-200 leading-relaxed">{info.conditionedEffect}</p>
                <div className="text-[11px] text-slate-300 bg-slate-950/50 rounded-xl px-3 py-2 space-y-1">
                  <p>
                    <strong className="text-rose-300">비자아 함정:</strong> {info.notSelfTrap}
                  </p>
                  <p>
                    <strong className="text-teal-300">대처 팁:</strong> {info.groundingTip}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
