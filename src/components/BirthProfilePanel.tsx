import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Clock,
  Eraser,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { CITY_PRESETS } from '../data/cities';
import { convertBirthInputToUtc } from '../lib/timezone';
import type { BirthInput } from '../types/hd';

interface BirthProfilePanelProps {
  profiles: BirthInput[];
  activeProfileId?: string;
  onSaveAndApply: (input: BirthInput) => void;
  onSelectProfile: (profile: BirthInput) => void;
  onDeleteProfile: (id: string) => void;
  isModal?: boolean;
  startFresh?: boolean;
  onClose?: () => void;
}

const SAMPLE_PROFILES: BirthInput[] = [
  {
    id: 'sample-projector',
    name: '예시 · 프로젝터 (3/5)',
    year: 1992,
    month: 8,
    day: 14,
    hour: 9,
    minute: 30,
    cityLabel: '서울',
    timeZone: 'Asia/Seoul',
  },
  {
    id: 'sample-mg',
    name: '예시 · 매니페스팅 제너레이터',
    year: 1988,
    month: 7,
    day: 15,
    hour: 14,
    minute: 30,
    cityLabel: '서울',
    timeZone: 'Asia/Seoul',
  },
  {
    id: 'sample-reflector',
    name: '예시 · 부산 출생 차트',
    year: 1997,
    month: 3,
    day: 21,
    hour: 18,
    minute: 15,
    cityLabel: '부산',
    timeZone: 'Asia/Seoul',
  },
];

function toHalfWidthDigits(raw: string): string {
  return raw.replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
}

function onlyDigits(raw: string, maxLen: number): string {
  return toHalfWidthDigits(raw).replace(/\D/g, '').slice(0, maxLen);
}

function formatKoreanAmPm(hour: number, minute: number): string {
  const period = hour < 12 ? '오전' : '오후';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${period} ${h12}시 ${String(minute).padStart(2, '0')}분 (${String(hour).padStart(
    2,
    '0'
  )}:${String(minute).padStart(2, '0')})`;
}

export const BirthProfilePanel: React.FC<BirthProfilePanelProps> = ({
  profiles,
  activeProfileId,
  onSaveAndApply,
  onSelectProfile,
  onDeleteProfile,
  isModal = false,
  startFresh = false,
  onClose,
}) => {
  const initialProfile = startFresh
    ? undefined
    : profiles.find((p) => p.id === activeProfileId);

  const [editingProfileId, setEditingProfileId] = useState<string | undefined>(
    initialProfile?.id
  );
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [yearStr, setYearStr] = useState(
    initialProfile ? String(initialProfile.year) : ''
  );
  const [monthStr, setMonthStr] = useState(
    initialProfile ? String(initialProfile.month) : ''
  );
  const [dayStr, setDayStr] = useState(
    initialProfile ? String(initialProfile.day) : ''
  );
  const [hourStr, setHourStr] = useState(
    initialProfile ? String(initialProfile.hour) : ''
  );
  const [minuteStr, setMinuteStr] = useState(
    initialProfile ? String(initialProfile.minute).padStart(2, '0') : ''
  );
  const [unknownTime, setUnknownTime] = useState(Boolean(initialProfile?.unknownTime));
  const [cityLabel, setCityLabel] = useState(initialProfile?.cityLabel ?? '서울');
  const [timeZone, setTimeZone] = useState(initialProfile?.timeZone ?? 'Asia/Seoul');
  const [useStandardKstOverride, setUseStandardKstOverride] = useState(
    Boolean(
      initialProfile?.useManualOffset && initialProfile?.manualOffsetMinutes === 540
    )
  );
  const [error, setError] = useState<string | null>(null);

  const yearRef = useRef<HTMLInputElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  const dayRef = useRef<HTMLInputElement>(null);
  const hourRef = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);

  const parsedFields = useMemo(() => {
    const y = Number(yearStr);
    const m = Number(monthStr);
    const d = Number(dayStr);
    const h = unknownTime ? 12 : hourStr === '' ? NaN : Number(hourStr);
    const min = unknownTime ? 0 : minuteStr === '' ? 0 : Number(minuteStr);

    const hasValidDateNumbers =
      yearStr.length === 4 &&
      y >= 1900 &&
      y <= 2099 &&
      monthStr !== '' &&
      m >= 1 &&
      m <= 12 &&
      dayStr !== '' &&
      d >= 1 &&
      d <= 31;

    let isRealCalendarDate = false;
    if (hasValidDateNumbers) {
      const check = new Date(Date.UTC(y, m - 1, d));
      isRealCalendarDate =
        check.getUTCFullYear() === y &&
        check.getUTCMonth() === m - 1 &&
        check.getUTCDate() === d;
    }

    const isValidTime =
      unknownTime ||
      (!Number.isNaN(h) &&
        h >= 0 &&
        h <= 23 &&
        !Number.isNaN(min) &&
        min >= 0 &&
        min <= 59);

    return {
      y,
      m,
      d,
      h,
      min,
      hasValidDateNumbers,
      isRealCalendarDate,
      isValidTime,
      ready: isRealCalendarDate && isValidTime,
    };
  }, [yearStr, monthStr, dayStr, hourStr, minuteStr, unknownTime]);

  const previewTzInfo = useMemo(() => {
    if (!parsedFields.ready) return null;
    try {
      return convertBirthInputToUtc({
        name: name.trim() || '나의 차트',
        year: parsedFields.y,
        month: parsedFields.m,
        day: parsedFields.d,
        hour: parsedFields.h,
        minute: parsedFields.min,
        cityLabel,
        timeZone,
        useManualOffset: useStandardKstOverride,
        manualOffsetMinutes: useStandardKstOverride ? 540 : undefined,
      });
    } catch {
      return null;
    }
  }, [name, parsedFields, cityLabel, timeZone, useStandardKstOverride]);

  const rawDstCheck = useMemo(() => {
    if (!parsedFields.ready) return null;
    try {
      return convertBirthInputToUtc({
        name: name.trim() || '나의 차트',
        year: parsedFields.y,
        month: parsedFields.m,
        day: parsedFields.d,
        hour: parsedFields.h,
        minute: parsedFields.min,
        cityLabel,
        timeZone,
      });
    } catch {
      return null;
    }
  }, [name, parsedFields, cityLabel, timeZone]);

  const handleCityChange = (selectedLabel: string) => {
    const preset = CITY_PRESETS.find((c) => c.label === selectedLabel);
    if (preset) {
      setCityLabel(preset.label);
      setTimeZone(preset.timeZone);
      setUseStandardKstOverride(false);
    }
  };

  const handleClearFields = () => {
    setEditingProfileId(undefined);
    setName('');
    setYearStr('');
    setMonthStr('');
    setDayStr('');
    setHourStr('');
    setMinuteStr('');
    setUnknownTime(false);
    setUseStandardKstOverride(false);
    setError(null);
    yearRef.current?.focus();
  };

  const handleToggleUnknownTime = (checked: boolean) => {
    setUnknownTime(checked);
    if (checked) {
      setHourStr('12');
      setMinuteStr('00');
    } else {
      setHourStr('');
      setMinuteStr('');
    }
  };

  const handleYearPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = toHalfWidthDigits(e.clipboardData.getData('text')).trim();
    const match = /^(\d{4})[.\-/\s년]+(\d{1,2})[.\-/\s월]+(\d{1,2})/.exec(pasted);
    const compact = /^(\d{4})(\d{2})(\d{2})$/.exec(pasted);
    const hit = match ?? compact;
    if (!hit) return;
    e.preventDefault();
    setYearStr(hit[1]);
    setMonthStr(String(Number(hit[2])));
    setDayStr(String(Number(hit[3])));
    if (!unknownTime) hourRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (yearStr.length !== 4 || parsedFields.y < 1900 || parsedFields.y > 2099) {
      setError('생년(YYYY)을 1900~2099 사이의 4자리 숫자로 입력해 주세요.');
      yearRef.current?.focus();
      return;
    }
    if (!monthStr || parsedFields.m < 1 || parsedFields.m > 12) {
      setError('출생 월을 1~12 사이의 숫자로 입력해 주세요.');
      monthRef.current?.focus();
      return;
    }
    if (!dayStr || !parsedFields.isRealCalendarDate) {
      setError(`${parsedFields.y}년 ${parsedFields.m}월에 존재하지 않는 날짜입니다. 일을 다시 확인해 주세요.`);
      dayRef.current?.focus();
      return;
    }
    if (!unknownTime && hourStr === '') {
      setError('출생 시각(시, 0~23)을 입력하거나 "출생 시·분을 모름"을 체크해 주세요.');
      hourRef.current?.focus();
      return;
    }
    if (!unknownTime && parsedFields.h === 24) {
      setError('24시는 입력할 수 없습니다. 자정(밤 12시, 그날의 시작 00:00) 출생이면 0시로 입력해 주세요.');
      hourRef.current?.focus();
      return;
    }
    if (!unknownTime && (Number.isNaN(parsedFields.h) || parsedFields.h < 0 || parsedFields.h > 23)) {
      setError('출생 시(24시간제)는 0~23 사이의 숫자로 입력해 주세요.');
      hourRef.current?.focus();
      return;
    }
    if (!unknownTime && (Number.isNaN(parsedFields.min) || parsedFields.min < 0 || parsedFields.min > 59)) {
      setError('출생 분은 0~59 사이의 숫자로 입력해 주세요.');
      minuteRef.current?.focus();
      return;
    }

    const input: BirthInput = {
      id: editingProfileId ?? `profile-${Date.now()}`,
      name: name.trim() || '나의 차트',
      year: parsedFields.y,
      month: parsedFields.m,
      day: parsedFields.d,
      hour: parsedFields.h,
      minute: parsedFields.min,
      cityLabel,
      timeZone,
      useManualOffset: useStandardKstOverride,
      manualOffsetMinutes: useStandardKstOverride ? 540 : undefined,
      unknownTime,
    };
    onSaveAndApply(input);
    onClose?.();
  };

  return (
    <div className="space-y-6">
      <div className="cosmic-card rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-300 bg-teal-400/10 border border-teal-400/20 px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              정밀 천문 역력 기반 개인 트랜짓 계산기
            </div>
            <h2 className="font-serif-kr text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight">
              {isModal
                ? startFresh
                  ? '새 출생 정보 입력'
                  : '생년월일시분 수정 및 프로필 관리'
                : '내 생년·월·일·시·분을 입력해 오늘의 트랜짓을 열어보세요'}
            </h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              입력하신 출생 정보는 브라우저(<code className="text-teal-300">localStorage</code>)에만 안전하게 저장되며,
              외부 서버로 전송되지 않습니다.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isModal && (yearStr || monthStr || dayStr || hourStr || minuteStr) && (
              <button
                type="button"
                onClick={handleClearFields}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-teal-200 text-xs px-3 py-1.5 rounded-lg border border-slate-700/80 hover:border-teal-400/40 bg-slate-900/70 transition cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                입력칸 비우기
              </button>
            )}
            {isModal && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-slate-400 hover:text-slate-100 text-sm px-3 py-1.5 rounded-lg border border-slate-700/80 hover:bg-slate-800/70 transition cursor-pointer"
              >
                닫기
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Name & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-300">이름 / 별칭 (선택)</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 나의 차트"
                className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-400 transition"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-300">출생 도시 (시간대 자동 반영)</span>
              <select
                value={cityLabel}
                onChange={(e) => handleCityChange(e.target.value)}
                className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-teal-400 transition"
              >
                <optgroup label="대한민국">
                  {CITY_PRESETS.filter((c) => c.group === 'korea').map((c) => (
                    <option key={c.label} value={c.label}>
                      {c.label} ({c.timeZone})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="해외 주요 도시">
                  {CITY_PRESETS.filter((c) => c.group === 'world').map((c) => (
                    <option key={c.label} value={c.label}>
                      {c.label} · {c.country} ({c.timeZone})
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
          </div>

          {/* 5-field Direct Birth Date & Time Input */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-teal-200 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                출생 생년 · 월 · 일 · 시 · 분 (양력 · 24시간제 숫자 입력)
              </span>
              <span className="text-[11px] text-slate-400">
                오후 2시 30분 → 시: <strong className="text-slate-200">14</strong> / 분:{' '}
                <strong className="text-slate-200">30</strong>
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">생년 (YYYY)</span>
                <div className="relative">
                  <input
                    ref={yearRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={yearStr}
                    onPaste={handleYearPaste}
                    onChange={(e) => {
                      const prevLen = yearStr.length;
                      const val = onlyDigits(e.target.value, 4);
                      setYearStr(val);
                      if (val.length === 4 && prevLen < 4) monthRef.current?.focus();
                    }}
                    placeholder="1990"
                    className="w-full rounded-xl bg-slate-900/95 border border-slate-700/80 pl-3 pr-7 py-2.5 text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-teal-400 transition"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none">
                    년
                  </span>
                </div>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">월 (1~12)</span>
                <div className="relative">
                  <input
                    ref={monthRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={monthStr}
                    onChange={(e) => {
                      const prevLen = monthStr.length;
                      const val = onlyDigits(e.target.value, 2);
                      setMonthStr(val);
                      if (val.length === 2 && prevLen < 2) dayRef.current?.focus();
                    }}
                    placeholder="8"
                    className="w-full rounded-xl bg-slate-900/95 border border-slate-700/80 pl-3 pr-7 py-2.5 text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-teal-400 transition"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none">
                    월
                  </span>
                </div>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">일 (1~31)</span>
                <div className="relative">
                  <input
                    ref={dayRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={dayStr}
                    onChange={(e) => {
                      const prevLen = dayStr.length;
                      const val = onlyDigits(e.target.value, 2);
                      setDayStr(val);
                      if (val.length === 2 && prevLen < 2 && !unknownTime) hourRef.current?.focus();
                    }}
                    placeholder="14"
                    className="w-full rounded-xl bg-slate-900/95 border border-slate-700/80 pl-3 pr-7 py-2.5 text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-teal-400 transition"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none">
                    일
                  </span>
                </div>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">시 (0~23)</span>
                <div className="relative">
                  <input
                    ref={hourRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    disabled={unknownTime}
                    value={hourStr}
                    onChange={(e) => {
                      const prevLen = hourStr.length;
                      const val = onlyDigits(e.target.value, 2);
                      setHourStr(val);
                      if (val.length === 2 && prevLen < 2) minuteRef.current?.focus();
                    }}
                    placeholder="14"
                    className="w-full rounded-xl bg-slate-900/95 border border-slate-700/80 pl-3 pr-7 py-2.5 text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-teal-400 transition disabled:opacity-45 disabled:cursor-not-allowed"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none">
                    시
                  </span>
                </div>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">분 (0~59)</span>
                <div className="relative">
                  <input
                    ref={minuteRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    disabled={unknownTime}
                    value={minuteStr}
                    onChange={(e) => setMinuteStr(onlyDigits(e.target.value, 2))}
                    placeholder="30"
                    className="w-full rounded-xl bg-slate-900/95 border border-slate-700/80 pl-3 pr-7 py-2.5 text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-teal-400 transition disabled:opacity-45 disabled:cursor-not-allowed"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none">
                    분
                  </span>
                </div>
              </label>
            </div>

            {/* Unknown time toggle & live confirmation badge */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer hover:text-teal-200 transition">
                <input
                  type="checkbox"
                  checked={unknownTime}
                  onChange={(e) => handleToggleUnknownTime(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-900 accent-teal-400"
                />
                <span>출생 시·분을 모름 (정오 12:00 기준으로 계산)</span>
              </label>

              {parsedFields.ready && (
                <div className="text-xs text-teal-200 bg-teal-400/10 border border-teal-400/25 rounded-full px-3 py-1">
                  입력 확인:{' '}
                  <strong>
                    {parsedFields.y}년 {parsedFields.m}월 {parsedFields.d}일{' '}
                    {formatKoreanAmPm(parsedFields.h, parsedFields.min)}
                  </strong>{' '}
                  · {cityLabel}
                </div>
              )}
            </div>

            {unknownTime && (
              <p className="text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3 py-2">
                ※ 출생 시각이 정오(12:00)로 가정되므로, 달(Moon)과 일부 효(Line)·프로파일은 실제 출생 시각에 따라 달라질 수 있습니다.
              </p>
            )}
          </div>

          {rawDstCheck?.isHistoricalSpecialOffset && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-4 text-xs text-amber-100 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <p className="font-semibold text-amber-200 mb-0.5">역사적 시간대/서머타임 자동 감지됨</p>
                  <p>{rawDstCheck.historicalNotice}</p>
                </div>
              </div>
              {rawDstCheck.appliedOffsetMinutes === 600 && timeZone === 'Asia/Seoul' && (
                <label className="flex items-center gap-2 pl-6 cursor-pointer text-amber-200/90 hover:text-amber-100">
                  <input
                    type="checkbox"
                    checked={useStandardKstOverride}
                    onChange={(e) => setUseStandardKstOverride(e.target.checked)}
                    className="rounded border-amber-400/50 bg-slate-900 accent-amber-400"
                  />
                  <span>출생증명서 시각이 서머타임이 아닌 일반 표준시(UTC+09:00) 기준입니다</span>
                </label>
              )}
            </div>
          )}

          {previewTzInfo && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 bg-slate-900/50 border border-slate-800/80 rounded-xl px-4 py-2.5">
              <span>
                적용 시간대: <strong className="text-slate-200">{previewTzInfo.offsetLabel}</strong>
              </span>
              <span>
                변환된 UTC 시각:{' '}
                <strong className="text-teal-300 font-mono">
                  {previewTzInfo.utcDate.toISOString().slice(0, 16).replace('T', ' ')}Z
                </strong>
              </span>
            </div>
          )}

          {error && (
            <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 text-slate-950 font-semibold text-sm px-6 py-3 rounded-xl shadow-lg shadow-teal-500/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {editingProfileId ? '수정한 정보로 트랜짓 다시 보기' : '내 차트 기준으로 트랜짓 보기'}
            </button>
          </div>
        </form>
      </div>

      {/* Saved Profiles */}
      {profiles.length > 0 && (
        <div className="cosmic-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-3">
            <BookmarkCheck className="w-4 h-4 text-teal-300" />
            저장된 프로필 ({profiles.length})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {profiles.map((p) => {
              const isActive = p.id === activeProfileId;
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition ${
                    isActive
                      ? 'bg-teal-400/10 border-teal-400/40 text-teal-100'
                      : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProfile(p);
                      onClose?.();
                    }}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="text-sm font-medium flex items-center gap-1.5">
                      {isActive && <UserCheck className="w-3.5 h-3.5 text-teal-300" />}
                      {p.name}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {p.year}.{String(p.month).padStart(2, '0')}.{String(p.day).padStart(2, '0')}{' '}
                      {String(p.hour).padStart(2, '0')}:{String(p.minute).padStart(2, '0')} · {p.cityLabel}
                    </div>
                  </button>
                  {p.id && (
                    <button
                      type="button"
                      onClick={() => onDeleteProfile(p.id!)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                      title="프로필 삭제"
                      aria-label="프로필 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sample Presets */}
      <div className="cosmic-card rounded-2xl p-5">
        <p className="text-xs font-medium text-slate-400 mb-3">
          먼저 샘플 차트로 트랜짓 해설을 체험해 볼 수도 있습니다
        </p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROFILES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                onSaveAndApply({ ...s, id: `profile-${s.id}` });
                onClose?.();
              }}
              className="text-xs bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700/80 px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              {s.name} ({s.year}.{s.month}.{s.day})
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
