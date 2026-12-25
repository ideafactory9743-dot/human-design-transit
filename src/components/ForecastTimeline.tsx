import React from 'react';
import { CalendarRange, Zap, Sparkles, ArrowRight } from 'lucide-react';
import { CHANNELS_KNOWLEDGE } from '../data/hdKnowledge';
import { PLANET_META } from '../data/hdStructure';
import { formatShortTime } from '../lib/timezone';
import type { ForecastEvent } from '../types/hd';

interface ForecastTimelineProps {
  events: ForecastEvent[];
  displayTimeZone: string;
  onJumpToDate: (dateUtc: Date) => void;
}

export const ForecastTimeline: React.FC<ForecastTimelineProps> = ({
  events,
  displayTimeZone,
  onJumpToDate,
}) => {
  return (
    <section className="space-y-4">
      <div>
        <h3 className="font-serif-kr text-xl font-bold text-slate-50 flex items-center gap-2">
          <CalendarRange className="w-5 h-5 text-teal-300" />
          향후 7일 개인 트랜짓 예보
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          앞으로 7일 동안 내 선천 게이트와 만나 열리고 닫히는 채널 구간입니다. 클릭하면 해당 시점으로 타임머신이 즉시 이동합니다.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="cosmic-card rounded-2xl p-5 text-sm text-slate-300">
          향후 7일 동안 새롭게 형성되는 개인 브릿지/공명 채널이 없습니다.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {events.map((evt) => {
            const chInfo = CHANNELS_KNOWLEDGE[evt.channel.id];
            const isBridge = evt.kind === 'personal_bridge';
            return (
              <button
                key={evt.id}
                type="button"
                onClick={() => onJumpToDate(evt.startUtc)}
                className={`text-left rounded-2xl p-4 border transition cursor-pointer hover:brightness-115 group ${
                  isBridge
                    ? 'bg-amber-950/20 border-amber-400/30 hover:border-amber-300/60'
                    : 'bg-teal-950/20 border-teal-400/25 hover:border-teal-300/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      isBridge
                        ? 'bg-amber-400/15 text-amber-200 border-amber-400/35'
                        : 'bg-teal-400/15 text-teal-200 border-teal-400/35'
                    }`}
                  >
                    {isBridge ? <Zap className="w-2.5 h-2.5" /> : <Sparkles className="w-2.5 h-2.5" />}
                    {isBridge ? '전자기 브릿지' : '공명 집단 채널'}
                  </span>
                  <span className="text-[11px] text-slate-400 group-hover:text-teal-200 inline-flex items-center gap-1 transition">
                    시점 이동 <ArrowRight className="w-3 h-3" />
                  </span>
                </div>

                <div className="text-sm font-bold text-slate-100">
                  <span className="font-mono text-teal-300 mr-1.5">{evt.channel.id}</span>
                  {chInfo?.name.split(' (')[0]}
                </div>

                <div className="text-[11px] text-slate-300 mt-1.5 font-mono">
                  {evt.ongoingAtStart ? '현재 진행 중' : formatShortTime(evt.startUtc, displayTimeZone)}
                  {'  ~  '}
                  {evt.ongoingAtEnd ? '7일 이후 유지' : formatShortTime(evt.endUtc, displayTimeZone)}
                </div>

                <div className="text-[11px] text-slate-400 mt-1">
                  관여 행성:{' '}
                  {evt.primaryTransitPlanets
                    .map((p) => `${PLANET_META[p].symbol}${PLANET_META[p].ko}`)
                    .join(', ')}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
