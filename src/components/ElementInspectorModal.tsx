import React from 'react';
import { X, Zap } from 'lucide-react';
import { CENTERS_KNOWLEDGE, CHANNELS_KNOWLEDGE, GATES_KNOWLEDGE } from '../data/hdKnowledge';
import { PLANET_META } from '../data/hdStructure';
import type { CenterId, ChannelDef, PersonalTransitOverlay } from '../types/hd';

export type InspectedTarget =
  | { type: 'center'; id: CenterId }
  | { type: 'channel'; channel: ChannelDef }
  | null;

interface ElementInspectorModalProps {
  target: InspectedTarget;
  overlay: PersonalTransitOverlay;
  onClose: () => void;
}

export const ElementInspectorModal: React.FC<ElementInspectorModalProps> = ({
  target,
  overlay,
  onClose,
}) => {
  if (!target) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="요소 상세 해설"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg cosmic-card rounded-3xl p-6 space-y-4 shadow-2xl border border-slate-700/80 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {target.type === 'center' && (() => {
          const info = CENTERS_KNOWLEDGE[target.id];
          const isNatalDefined = overlay.natal.definedCenters.includes(target.id);
          const isNowDefined = overlay.compositeDefinedCenters.includes(target.id);
          const statusLabel = isNatalDefined
            ? '선천 정의 (고유한 에너지)'
            : isNowDefined
            ? '트랜짓 일시 정의 (조건화 중)'
            : '미정의 (열린 수용 공간)';

          return (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full mb-2 ${
                      isNatalDefined
                        ? 'bg-amber-400/15 text-amber-200 border border-amber-400/35'
                        : isNowDefined
                        ? 'bg-teal-400/15 text-teal-200 border border-teal-400/35'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {statusLabel}
                  </span>
                  <h3 className="font-serif-kr text-xl font-bold text-slate-50">{info.ko}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{info.role}</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="닫기"
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-200 leading-relaxed">
                <p>{isNatalDefined ? info.definedTrait : info.undefinedWisdom}</p>
                {!isNatalDefined && isNowDefined && (
                  <div className="bg-teal-950/40 border border-teal-400/30 rounded-2xl p-4 space-y-2 text-xs">
                    <p className="font-semibold text-teal-200">오늘 트랜짓 체감</p>
                    <p>{info.conditionedEffect}</p>
                    <p className="text-rose-200">
                      <strong>주의:</strong> {info.notSelfTrap}
                    </p>
                    <p className="text-teal-100">
                      <strong>대처법:</strong> {info.groundingTip}
                    </p>
                  </div>
                )}
              </div>
            </>
          );
        })()}

        {target.type === 'channel' && (() => {
          const ch = target.channel;
          const info = CHANNELS_KNOWLEDGE[ch.id];
          const analyzed = overlay.channels.find((c) => c.channel.id === ch.id);
          const gateA = GATES_KNOWLEDGE[ch.gateA];
          const gateB = GATES_KNOWLEDGE[ch.gateB];

          return (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  {analyzed && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full mb-2 bg-teal-400/15 text-teal-200 border border-teal-400/35">
                      {analyzed.kind === 'personal_bridge' && <Zap className="w-3 h-3 text-amber-300" />}
                      {analyzed.kind === 'personal_bridge'
                        ? '나만의 전자기 브릿지'
                        : analyzed.kind === 'personal_resonant_collective'
                        ? '공명 집단 채널'
                        : analyzed.kind === 'collective_only'
                        ? '순수 집단 배경장'
                        : analyzed.kind === 'natal_reinforced'
                        ? '선천 채널 강화'
                        : '선천 고유 채널'}
                    </span>
                  )}
                  <h3 className="font-serif-kr text-xl font-bold text-slate-50">
                    <span className="font-mono text-teal-300 mr-1.5">{ch.id}</span>
                    {info?.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {CENTERS_KNOWLEDGE[ch.centerA].ko} ↔ {CENTERS_KNOWLEDGE[ch.centerB].ko}
                    {info ? ` · ${info.circuit}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="닫기"
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {info && (
                <div className="space-y-3 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  <p className="text-slate-300">{info.theme}</p>
                  <p>
                    {analyzed?.kind === 'collective_only'
                      ? info.collectiveReading
                      : info.personalReading}
                  </p>
                  <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-xs text-teal-100">
                    <strong className="text-teal-300 mr-1">실천 가이드:</strong>
                    {info.actionTip}
                  </div>
                </div>
              )}

              {/* Both Gates Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                {[
                  { g: ch.gateA, gInfo: gateA, n: analyzed?.natalPlanetsA, t: analyzed?.transitPlanetsA },
                  { g: ch.gateB, gInfo: gateB, n: analyzed?.natalPlanetsB, t: analyzed?.transitPlanetsB },
                ].map(({ g, gInfo, n, t }) => (
                  <div key={g} className="bg-slate-900/75 border border-slate-800 rounded-xl p-3 space-y-1">
                    <div className="font-bold text-slate-100">
                      <span className="font-mono text-teal-300 mr-1">{g}</span>
                      {gInfo?.name}
                    </div>
                    <p className="text-[11px] text-slate-400">{gInfo?.keynote}</p>
                    {((n && n.length > 0) || (t && t.length > 0)) && (
                      <div className="text-[10px] text-amber-200 pt-1">
                        {n && n.map((p) => `선천 ${PLANET_META[p.planet].ko}`).join(', ')}
                        {n && n.length > 0 && t && t.length > 0 ? ' · ' : ''}
                        {t && t.map((p) => `트랜짓 ${PLANET_META[p.planet].ko}`).join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
};
