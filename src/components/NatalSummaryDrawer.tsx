import React from 'react';
import { X, Compass, Sparkles } from 'lucide-react';
import {
  AUTHORITIES_KNOWLEDGE,
  CENTERS_KNOWLEDGE,
  CHANNELS_KNOWLEDGE,
  DEFINITION_LABELS_KO,
  GATES_KNOWLEDGE,
  PROFILES_KNOWLEDGE,
  TYPES_KNOWLEDGE,
} from '../data/hdKnowledge';
import { PLANET_META, PLANET_ORDER } from '../data/hdStructure';
import { formatKst } from '../lib/timezone';
import type { NatalChart } from '../types/hd';

interface NatalSummaryDrawerProps {
  natal: NatalChart;
  onClose: () => void;
}

export const NatalSummaryDrawer: React.FC<NatalSummaryDrawerProps> = ({ natal, onClose }) => {
  const typeInfo = TYPES_KNOWLEDGE[natal.type];
  const authInfo = AUTHORITIES_KNOWLEDGE[natal.authority];
  const profileInfo = PROFILES_KNOWLEDGE[natal.profile];
  const defInfo = DEFINITION_LABELS_KO[natal.definition];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="선천 차트 원형"
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-full overflow-y-auto bg-[#0b0f1b] border-l border-slate-800 p-6 sm:p-8 space-y-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300 bg-rose-500/10 border border-rose-400/25 px-3 py-1 rounded-full mb-2">
              <Compass className="w-3.5 h-3.5" />
              선천 차트 원형 (Natal BodyGraph)
            </div>
            <h2 className="font-serif-kr text-2xl font-bold text-slate-50">{natal.input.name}</h2>
            <p className="text-xs text-slate-400 mt-1">
              출생: {natal.input.year}.{String(natal.input.month).padStart(2, '0')}.
              {String(natal.input.day).padStart(2, '0')}{' '}
              {String(natal.input.hour).padStart(2, '0')}:{String(natal.input.minute).padStart(2, '0')}{' '}
              · {natal.input.cityLabel} ({natal.timezoneInfo.offsetLabel})
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              디자인(무의식 88°) 시점: {formatKst(natal.designUtc, 'Asia/Seoul')} (KST)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-2 rounded-xl bg-slate-900 border border-slate-700/80 text-slate-400 hover:text-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Core Summary Grid */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
            <span className="text-slate-400">타입 (Type)</span>
            <p className="text-base font-bold text-teal-200 mt-1">{typeInfo.ko}</p>
            <p className="text-[11px] text-slate-400 mt-1">전략: {typeInfo.strategy}</p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
            <span className="text-slate-400">내적 권위 (Authority)</span>
            <p className="text-base font-bold text-amber-200 mt-1">{authInfo.ko}</p>
            <p className="text-[11px] text-slate-400 mt-1">시그니처: {typeInfo.signature}</p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
            <span className="text-slate-400">프로파일 (Profile)</span>
            <p className="text-base font-bold text-slate-100 mt-1">
              {natal.profile} {profileInfo ? `· ${profileInfo.name}` : ''}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">{profileInfo?.summary}</p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
            <span className="text-slate-400">정의 형태 (Definition)</span>
            <p className="text-base font-bold text-purple-200 mt-1">{defInfo.ko}</p>
            <p className="text-[11px] text-slate-400 mt-1">{defInfo.desc}</p>
          </div>
        </div>

        {/* Incarnation Cross */}
        <div className="bg-slate-900/65 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="text-xs font-semibold text-teal-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            인카네이션 크로스
          </div>
          <p className="text-sm font-bold text-slate-100">{natal.incarnationCross.label}</p>
          <p className="text-[11px] text-slate-400">
            태양/지구(의식): {GATES_KNOWLEDGE[natal.incarnationCross.pSunGate]?.name} ·{' '}
            {GATES_KNOWLEDGE[natal.incarnationCross.pEarthGate]?.name}
          </p>
        </div>

        {/* Defined Channels */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-slate-200">
            선천 정의 채널 ({natal.definedChannels.length}개)
          </h4>
          {natal.definedChannels.length === 0 ? (
            <p className="text-xs text-slate-400">정의된 선천 채널이 없습니다 (리플렉터).</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {natal.definedChannels.map((ch) => (
                <div
                  key={ch.id}
                  className="text-xs bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-1.5 text-slate-200"
                >
                  <span className="font-mono text-amber-300 mr-1.5">{ch.id}</span>
                  {CHANNELS_KNOWLEDGE[ch.id]?.name.split(' (')[0]}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Hanging Gates */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-slate-200">
            트랜짓과 연결 대기 중인 선천 잠재 게이트 ({natal.hangingGates.length}개)
          </h4>
          <p className="text-[11px] text-slate-400">
            하늘의 행성이 아래 게이트의 반대편 파트너를 통과할 때 나만의 전자기 브릿지 채널이 열립니다.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {natal.hangingGates.map((g) => (
              <span
                key={g}
                title={GATES_KNOWLEDGE[g]?.name}
                className="text-xs font-mono bg-teal-400/10 border border-teal-400/25 text-teal-200 px-2.5 py-1 rounded-lg"
              >
                {g}
              </span>
            ))}
          </div>
        </div>

        {/* 26 Planet Table */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-slate-200">26개 선천 행성 활성화 표</h4>
          <div className="overflow-hidden rounded-2xl border border-slate-800">
            <table className="w-full text-xs">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="py-2 px-3 text-left text-rose-300">무의식 (Design)</th>
                  <th className="py-2 px-3 text-center">행성</th>
                  <th className="py-2 px-3 text-right text-slate-200">의식 (Personality)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/50">
                {PLANET_ORDER.map((key) => {
                  const d = natal.design.find((a) => a.planet === key)!;
                  const p = natal.personality.find((a) => a.planet === key)!;
                  const meta = PLANET_META[key];
                  return (
                    <tr key={key}>
                      <td className="py-2 px-3 font-mono text-rose-200">
                        {d.gate}.{d.line}
                        {d.isRetrograde && 'R'}
                        <span className="text-[10px] text-slate-500 ml-1.5">
                          ({d.zodiacSign} {d.zodiacDegree.toFixed(1)}°)
                        </span>
                      </td>
                      <td className="py-2 px-3 text-center text-slate-300 whitespace-nowrap">
                        {meta.symbol} {meta.ko}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-slate-100">
                        <span className="text-[10px] text-slate-500 mr-1.5">
                          ({p.zodiacSign} {p.zodiacDegree.toFixed(1)}°)
                        </span>
                        {p.gate}.{p.line}
                        {p.isRetrograde && 'R'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Centers Snapshot */}
        <div className="space-y-2 pb-4">
          <h4 className="text-sm font-semibold text-slate-200">9개 센터 상태</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {natal.definedCenters.map((c) => (
              <div key={c} className="bg-amber-400/10 border border-amber-400/25 rounded-xl p-3">
                <strong className="text-amber-200">{CENTERS_KNOWLEDGE[c].ko} (정의)</strong>
                <p className="text-[11px] text-slate-300 mt-1">{CENTERS_KNOWLEDGE[c].definedTrait}</p>
              </div>
            ))}
            {natal.undefinedCenters.map((c) => (
              <div key={c} className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
                <strong className="text-slate-200">{CENTERS_KNOWLEDGE[c].ko} (미정의)</strong>
                <p className="text-[11px] text-slate-400 mt-1">{CENTERS_KNOWLEDGE[c].undefinedWisdom}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
