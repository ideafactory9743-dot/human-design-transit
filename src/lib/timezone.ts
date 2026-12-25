import type { BirthInput, TimezoneConversionResult } from '../types/hd';

function formatOffsetLabel(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `UTC${sign}${hh}:${mm}`;
}

function getLocalWallParts(utcMs: number, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(new Date(utcMs));
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = Number(p.value);
    }
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour,
    minute: map.minute,
    second: map.second,
  };
}

/**
 * Converts a local birth wall-clock date/time to an exact UTC Date,
 * respecting historical timezone rules (including Korea DST 1948-51, 55-60, 87-88).
 */
export function convertBirthInputToUtc(input: BirthInput): TimezoneConversionResult {
  const targetUtcLike = Date.UTC(
    input.year,
    input.month - 1,
    input.day,
    input.hour,
    input.minute,
    0,
    0
  );

  if (input.useManualOffset && typeof input.manualOffsetMinutes === 'number') {
    const utcDate = new Date(targetUtcLike - input.manualOffsetMinutes * 60_000);
    return {
      utcDate,
      appliedOffsetMinutes: input.manualOffsetMinutes,
      offsetLabel: formatOffsetLabel(input.manualOffsetMinutes),
      isHistoricalSpecialOffset: false,
      historicalNotice: `수동 시간대 오프셋(${formatOffsetLabel(input.manualOffsetMinutes)}) 적용됨`,
    };
  }

  let candidateMs = targetUtcLike;
  for (let i = 0; i < 4; i++) {
    const local = getLocalWallParts(candidateMs, input.timeZone);
    const localAsUtcLike = Date.UTC(
      local.year,
      local.month - 1,
      local.day,
      local.hour,
      local.minute,
      local.second,
      0
    );
    const diff = targetUtcLike - localAsUtcLike;
    if (diff === 0) break;
    candidateMs += diff;
  }

  const appliedOffsetMinutes = Math.round((targetUtcLike - candidateMs) / 60_000);
  const offsetLabel = formatOffsetLabel(appliedOffsetMinutes);

  let isHistoricalSpecialOffset = false;
  let historicalNotice: string | undefined;

  if (input.timeZone === 'Asia/Seoul' && appliedOffsetMinutes !== 540) {
    isHistoricalSpecialOffset = true;
    if (appliedOffsetMinutes === 600) {
      historicalNotice = `한국 역사적 서머타임(${offsetLabel})이 자동 반영되었습니다. 출생증명서 시각이 표준시(UTC+09:00) 기준이라면 아래 보정 옵션을 체크하세요.`;
    } else if (appliedOffsetMinutes === 510) {
      historicalNotice = `한국 역사적 표준시(${offsetLabel}, 1954~1961년 구간)가 자동 반영되었습니다.`;
    } else if (appliedOffsetMinutes === 570) {
      historicalNotice = `한국 역사적 서머타임(${offsetLabel}, 1955~1960년 구간)이 자동 반영되었습니다.`;
    } else {
      historicalNotice = `해당 출생 시점의 시간대 오프셋(${offsetLabel})이 자동 반영되었습니다.`;
    }
  }

  return {
    utcDate: new Date(candidateMs),
    appliedOffsetMinutes,
    offsetLabel,
    isHistoricalSpecialOffset,
    historicalNotice,
  };
}

export function formatKst(date: Date, timeZone = 'Asia/Seoul'): string {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatShortTime(date: Date, timeZone = 'Asia/Seoul'): string {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone,
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function toLocalDateTimeInputValue(date: Date, timeZone = 'Asia/Seoul'): string {
  const parts = getLocalWallParts(date.getTime(), timeZone);
  const y = String(parts.year).padStart(4, '0');
  const m = String(parts.month).padStart(2, '0');
  const d = String(parts.day).padStart(2, '0');
  const h = String(parts.hour).padStart(2, '0');
  const min = String(parts.minute).padStart(2, '0');
  return `${y}-${m}-${d}T${h}:${min}`;
}

export function parseLocalDateTimeInputValue(value: string, timeZone = 'Asia/Seoul'): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!match) return null;
  const converted = convertBirthInputToUtc({
    name: '',
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
    cityLabel: '',
    timeZone,
  });
  return converted.utcDate;
}
