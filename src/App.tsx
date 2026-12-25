import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Sparkles, UserCog } from 'lucide-react';
import { ActiveChannelsSection } from './components/ActiveChannelsSection';
import { BirthProfilePanel } from './components/BirthProfilePanel';
import { BodyGraph } from './components/BodyGraph';
import { ConditionedCentersSection } from './components/ConditionedCentersSection';
import { ElementInspectorModal, type InspectedTarget } from './components/ElementInspectorModal';
import { ExecutiveBriefing } from './components/ExecutiveBriefing';
import { ForecastTimeline } from './components/ForecastTimeline';
import { NatalSummaryDrawer } from './components/NatalSummaryDrawer';
import { PlanetaryTransitList } from './components/PlanetaryTransitList';
import { TransitTimeBar } from './components/TransitTimeBar';
import { TYPES_KNOWLEDGE } from './data/hdKnowledge';
import {
  analyzePersonalTransit,
  calculateNatalChart,
  scanUpcomingTransits,
} from './lib/hdEngine';
import type { BirthInput } from './types/hd';

const STORAGE_PROFILES_KEY = 'hd_transit_profiles_v1';
const STORAGE_ACTIVE_ID_KEY = 'hd_transit_active_id_v1';

function loadSavedProfiles(): BirthInput[] {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [profiles, setProfiles] = useState<BirthInput[]>(() => loadSavedProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string | undefined>(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_ID_KEY) ?? undefined;
    } catch {
      return undefined;
    }
  });

  const [transitDateUtc, setTransitDateUtc] = useState<Date>(() => new Date());
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileModalFresh, setProfileModalFresh] = useState(false);
  const [showNatalDrawer, setShowNatalDrawer] = useState(false);
  const [inspected, setInspected] = useState<InspectedTarget>(null);

  // Sync live mode every 60s
  useEffect(() => {
    if (!isLiveMode) return;
    const timer = window.setInterval(() => {
      setTransitDateUtc(new Date());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [isLiveMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profiles));
      if (activeProfileId) {
        localStorage.setItem(STORAGE_ACTIVE_ID_KEY, activeProfileId);
      } else {
        localStorage.removeItem(STORAGE_ACTIVE_ID_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [profiles, activeProfileId]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0],
    [profiles, activeProfileId]
  );

  const natalChart = useMemo(
    () => (activeProfile ? calculateNatalChart(activeProfile) : null),
    [activeProfile]
  );

  const overlay = useMemo(
    () => (natalChart ? analyzePersonalTransit(natalChart, transitDateUtc) : null),
    [natalChart, transitDateUtc]
  );

  // Compute 7-day forecast anchored to current transitDateUtc rounded to minute
  const forecastAnchorKey = Math.floor(transitDateUtc.getTime() / 60_000);
  const forecastEvents = useMemo(() => {
    if (!natalChart) return [];
    const anchor = new Date(forecastAnchorKey * 60_000);
    return scanUpcomingTransits(natalChart, anchor, 7, 2);
  }, [natalChart, forecastAnchorKey]);

  const handleSaveAndApply = (input: BirthInput) => {
    const newProfile: BirthInput = { ...input, id: input.id ?? `profile-${Date.now()}` };
    setProfiles((prev) => {
      const exists = prev.some((p) => p.id === newProfile.id);
      if (exists) return prev.map((p) => (p.id === newProfile.id ? newProfile : p));
      return [newProfile, ...prev];
    });
    setActiveProfileId(newProfile.id);
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (activeProfileId === id) {
        setActiveProfileId(next[0]?.id);
      }
      return next;
    });
  };

  const handleManualDateChange = (date: Date) => {
    setIsLiveMode(false);
    setTransitDateUtc(date);
  };

  const handleGoLive = () => {
    setIsLiveMode(true);
    setTransitDateUtc(new Date());
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#08090F]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400/25 to-amber-400/20 border border-teal-400/35 flex items-center justify-center shrink-0">
              <Sparkles className="w-4.5 h-4.5 text-teal-200" />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif-kr text-base sm:text-lg font-bold text-slate-50 truncate">
                휴먼디자인 트랜짓 나침반
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                내 선천 차트 × 지금 하늘 행성 실시간 맞춤 해설
              </p>
            </div>
          </div>

          {natalChart && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowNatalDrawer(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 px-3 py-2 rounded-xl transition cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-rose-300" />
                <span className="hidden sm:inline">내 선천 차트</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileModalFresh(false);
                  setShowProfileModal(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium bg-teal-400/12 hover:bg-teal-400/20 border border-teal-400/35 text-teal-200 px-3 py-2 rounded-xl transition cursor-pointer"
              >
                <UserCog className="w-3.5 h-3.5" />
                <span className="max-w-[140px] truncate">
                  생년월일시분 변경 · {natalChart.input.name}
                </span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {!natalChart || !overlay ? (
          <div className="max-w-3xl mx-auto py-4 sm:py-8 space-y-6">
            <div className="text-center space-y-3 mb-2">
              <p className="text-xs font-semibold tracking-[0.2em] text-teal-300 uppercase">
                Personal Human Design Transit Observatory
              </p>
              <h2 className="font-serif-kr text-3xl sm:text-4xl font-bold text-slate-50 leading-tight">
                오늘의 하늘이 <span className="text-teal-300">나의 차트</span>와 만나
                <br className="hidden sm:inline" /> 어떤 에너지를 열고 있을까요?
              </h2>
              <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
                단순한 공통 오늘의 운세가 아닙니다. 당신의 정확한 출생 시각으로 선천 바디그래프를 계산하고,
                지금 이 순간의 13개 행성 트랜짓을 중첩해 나에게만 열리는 전자기 채널과 조건화 주의보를 읽어 드립니다.
              </p>
            </div>

            <BirthProfilePanel
              profiles={profiles}
              activeProfileId={activeProfileId}
              onSaveAndApply={handleSaveAndApply}
              onSelectProfile={(p) => setActiveProfileId(p.id)}
              onDeleteProfile={handleDeleteProfile}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Active Profile Pill Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 px-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-slate-200 font-semibold">{natalChart.input.name}</span>
                <span>·</span>
                <span>{TYPES_KNOWLEDGE[natalChart.type].ko}</span>
                <span>·</span>
                <span>프로파일 {natalChart.profile}</span>
                <span>·</span>
                <span>
                  {natalChart.input.year}.{String(natalChart.input.month).padStart(2, '0')}.
                  {String(natalChart.input.day).padStart(2, '0')}{' '}
                  {String(natalChart.input.hour).padStart(2, '0')}:
                  {String(natalChart.input.minute).padStart(2, '0')}
                  {natalChart.input.unknownTime && (
                    <span className="text-amber-300 ml-1">(시간 미상 · 12:00 기준)</span>
                  )}{' '}
                  ({natalChart.input.cityLabel},{' '}
                  {natalChart.timezoneInfo.offsetLabel})
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalFresh(false);
                    setShowProfileModal(true);
                  }}
                  className="text-slate-200 hover:text-teal-200 hover:underline cursor-pointer"
                >
                  생년월일시분 수정
                </button>
                <span className="text-slate-700">|</span>
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalFresh(true);
                    setShowProfileModal(true);
                  }}
                  className="text-amber-300 hover:text-amber-200 hover:underline cursor-pointer"
                >
                  + 새 차트 입력
                </button>
                <span className="text-slate-700">|</span>
                <button
                  type="button"
                  onClick={() => setShowNatalDrawer(true)}
                  className="text-teal-300 hover:underline cursor-pointer"
                >
                  선천 차트 상세 보기 →
                </button>
              </div>
            </div>

            {/* Transit Time Machine Bar */}
            <TransitTimeBar
              transitDateUtc={transitDateUtc}
              isLiveMode={isLiveMode}
              onChangeDate={handleManualDateChange}
              onGoLive={handleGoLive}
              displayTimeZone="Asia/Seoul"
            />

            {/* Main Dashboard Grid: Sticky BodyGraph + Right Analysis Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
                <BodyGraph
                  overlay={overlay}
                  onSelectCenter={(id) => setInspected({ type: 'center', id })}
                  onSelectChannel={(channel) => setInspected({ type: 'channel', channel })}
                />
              </div>

              <div className="lg:col-span-7 space-y-8">
                <ExecutiveBriefing overlay={overlay} />
                <ActiveChannelsSection
                  overlay={overlay}
                  onSelectChannel={(channel) => setInspected({ type: 'channel', channel })}
                />
                <ConditionedCentersSection
                  overlay={overlay}
                  onSelectCenter={(id) => setInspected({ type: 'center', id })}
                />
              </div>
            </div>

            {/* Lower Full-Width Sections */}
            <div className="space-y-10 pt-4 border-t border-slate-800/70">
              <ForecastTimeline
                events={forecastEvents}
                displayTimeZone="Asia/Seoul"
                onJumpToDate={handleManualDateChange}
              />
              <PlanetaryTransitList overlay={overlay} />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/70 py-6 px-4 text-center text-[11px] text-slate-500">
        정밀 천문 역력(Astronomy Engine · True Ecliptic of Date & Osculating True Node)으로 브라우저 내에서 직접 계산됩니다.
      </footer>

      {/* Modals & Drawers */}
      {showProfileModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="출생 정보 입력"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
          onClick={() => setShowProfileModal(false)}
        >
          <div className="w-full max-w-2xl my-auto" onClick={(e) => e.stopPropagation()}>
            <BirthProfilePanel
              key={`${activeProfileId ?? 'empty'}-${profileModalFresh ? 'fresh' : 'edit'}`}
              profiles={profiles}
              activeProfileId={activeProfileId}
              onSaveAndApply={handleSaveAndApply}
              onSelectProfile={(p) => setActiveProfileId(p.id)}
              onDeleteProfile={handleDeleteProfile}
              isModal
              startFresh={profileModalFresh}
              onClose={() => setShowProfileModal(false)}
            />
          </div>
        </div>
      )}

      {showNatalDrawer && natalChart && (
        <NatalSummaryDrawer natal={natalChart} onClose={() => setShowNatalDrawer(false)} />
      )}

      {overlay && (
        <ElementInspectorModal
          target={inspected}
          overlay={overlay}
          onClose={() => setInspected(null)}
        />
      )}
    </div>
  );
}
