import React from 'react';
import { CalendarClock, ChevronLeft, ChevronRight, Radio, RotateCcw } from 'lucide-react';
import {
  formatKst,
  parseLocalDateTimeInputValue,
  toLocalDateTimeInputValue,
} from '../lib/timezone';

interface TransitTimeBarProps {
  transitDateUtc: Date;
  isLiveMode: boolean;
  onChangeDate: (date: Date) => void;
  onGoLive: () => void;
  displayTimeZone: string;
}

const STEP_BUTTONS = [
  { label: '-7일', hours: -168 },
  { label: '-1일', hours: -24 },
  { label: '-6시간', hours: -6 },
  { label: '+6시간', hours: 6 },
  { label: '+1일', hours: 24 },
  { label: '+7일', hours: 168 },
];

export const TransitTimeBar: React.FC<TransitTimeBarProps> = ({
  transitDateUtc,
  isLiveMode,
  onChangeDate,
  onGoLive,
  displayTimeZone,
}) => {
  const shiftHours = (hours: number) => {
    onChangeDate(new Date(transitDateUtc.getTime() + hours * 3_600_000));
  };

  return (
    <div className="cosmic-card rounded-2xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onGoLive}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition cursor-pointer ${
            isLiveMode
              ? 'bg-teal-400/15 border-teal-400/45 text-teal-200'
              : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-teal-400/40'
          }`}
        >
          {isLiveMode ? (
            <>
              <Radio className="w-3.5 h-3.5 text-teal-300 animate-subtle-pulse" />
              실시간 · 지금
            </>
          ) : (
            <>
              <RotateCcw className="w-3.5 h-3.5" />
              지금으로 복귀
            </>
          )}
        </button>

        <div className="flex items-center gap-2 text-sm text-slate-100 font-medium">
          <CalendarClock className="w-4 h-4 text-teal-300" />
          <span>{formatKst(transitDateUtc, displayTimeZone)}</span>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            ({displayTimeZone === 'Asia/Seoul' ? '한국시간' : displayTimeZone})
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
        <div className="flex items-center bg-slate-900/80 border border-slate-800 rounded-xl p-0.5 shrink-0">
          {STEP_BUTTONS.slice(0, 3).map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => shiftHours(b.hours)}
              className="inline-flex items-center gap-0.5 text-xs text-slate-300 hover:text-teal-200 hover:bg-slate-800/90 px-2 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-3 h-3 opacity-60" />
              {b.label}
            </button>
          ))}
          <div className="w-px h-4 bg-slate-800 mx-0.5" />
          {STEP_BUTTONS.slice(3).map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => shiftHours(b.hours)}
              className="inline-flex items-center gap-0.5 text-xs text-slate-300 hover:text-teal-200 hover:bg-slate-800/90 px-2 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap"
            >
              {b.label}
              <ChevronRight className="w-3 h-3 opacity-60" />
            </button>
          ))}
        </div>

        <input
          type="datetime-local"
          value={toLocalDateTimeInputValue(transitDateUtc, displayTimeZone)}
          onChange={(e) => {
            const parsed = parseLocalDateTimeInputValue(e.target.value, displayTimeZone);
            if (parsed) onChangeDate(parsed);
          }}
          className="text-xs bg-slate-900/90 border border-slate-700/80 text-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-teal-400 shrink-0"
          aria-label="트랜짓 날짜 및 시간 직접 선택"
        />
      </div>
    </div>
  );
};
