import React, { useEffect } from 'react';
import { useDocumentStore } from '../../store/useDocumentStore';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Play,
  Pause,
  RotateCcw,
  Clock,
  FileText,
  Activity,
  Layers,
} from 'lucide-react';

export const PresenterView: React.FC = () => {
  const {
    document,
    presentationSlideIndex,
    nextSlide,
    prevSlide,
    exitPresentation,
    speakerTimerSeconds,
    isSpeakerTimerRunning,
    toggleSpeakerTimer,
    resetSpeakerTimer,
    tickSpeakerTimer,
    engagementLogs,
  } = useDocumentStore();

  const currentSlide = document.slides[presentationSlideIndex];
  const nextSlideData = document.slides[presentationSlideIndex + 1];

  // Timer interval
  useEffect(() => {
    const timer = setInterval(() => {
      tickSpeakerTimer();
    }, 1000);
    return () => clearInterval(timer);
  }, [tickSpeakerTimer]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalInteractions = engagementLogs.length;
  const quizPointsEarned = engagementLogs.reduce((acc, log) => acc + (log.scoreAwarded || 0), 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-100 text-slate-800 flex flex-col select-none">
      {/* Presenter Top Bar */}
      <header className="h-12 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <span className="size-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <h2 className="font-bold text-sm text-slate-800">
            KinetiQ Presenter Console • {document.manifest.title}
          </h2>
        </div>

        {/* Presenter Timer */}
        <div className="flex items-center gap-3 bg-slate-50 px-4 py-1.5 rounded-lg border border-slate-200">
          <Clock className="size-4 text-cyan-700" />
          <span className="font-mono text-base font-bold text-cyan-800 tabular-nums">
            {formatTimer(speakerTimerSeconds)}
          </span>
          <button
            onClick={toggleSpeakerTimer}
            className="p-1 hover:text-cyan-700 transition"
            title={isSpeakerTimerRunning ? 'Pause Timer' : 'Resume Timer'}
            aria-label="Toggle Timer"
          >
            {isSpeakerTimerRunning ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </button>
          <button
            onClick={resetSpeakerTimer}
            className="p-1 hover:text-cyan-700 transition"
            title="Reset Timer"
            aria-label="Reset Timer"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>

        {/* End Presentation Button */}
        <button
          onClick={exitPresentation}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-lg text-xs font-semibold transition"
        >
          <X className="size-4" />
          <span>End Slide Show</span>
        </button>
      </header>

      {/* Main Console Grid */}
      <main className="flex-1 p-6 grid grid-cols-12 gap-6 overflow-hidden">
        {/* Left Column: Big Current Slide Preview */}
        <section className="col-span-8 flex flex-col">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-semibold text-slate-700 tabular-nums">
              Active Slide: {presentationSlideIndex + 1} of {document.slides.length}
            </span>
            <span className="text-cyan-700 font-mono">
              Aspect 16:9 • {currentSlide?.title || 'Untitled'}
            </span>
          </div>

          <div
            className="flex-1 rounded-xl border border-slate-300 overflow-hidden relative shadow-md flex items-center justify-center p-6 bg-white"
            style={{ backgroundColor: currentSlide?.backgroundColor || '#ffffff' }}
          >
            <div className="text-center text-slate-500">
              <h3 className="text-3xl font-black text-slate-900 mb-3">{currentSlide?.title}</h3>
              <p className="text-base text-slate-600">
                ({currentSlide?.elements.length || 0} slide elements rendered in live audience window)
              </p>
            </div>
          </div>
        </section>

        {/* Right Column: Next Slide, Speaker Notes, Analytics */}
        <section className="col-span-4 flex flex-col gap-4 overflow-y-auto">
          {/* Next Slide Preview */}
          <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs">
            <div className="text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
              <Layers className="size-4 text-purple-600" />
              <span>Next Slide</span>
            </div>
            {nextSlideData ? (
              <div
                className="w-full aspect-video rounded-lg border border-slate-200 flex items-center justify-center p-3 text-center bg-slate-50"
                style={{ backgroundColor: nextSlideData.backgroundColor || '#ffffff' }}
              >
                <span className="text-xs font-semibold text-slate-700">
                  {nextSlideData.title || 'Untitled Slide'}
                </span>
              </div>
            ) : (
              <div className="w-full aspect-video rounded-lg border border-dashed border-slate-200 flex items-center justify-center text-slate-400 text-xs bg-slate-50">
                End of presentation
              </div>
            )}
          </div>

          {/* Speaker Notes */}
          <div className="flex-1 bg-white border border-slate-200 rounded-xl p-4 flex flex-col shadow-xs">
            <div className="text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
              <FileText className="size-4 text-amber-600" />
              <span>Lecturer Speaker Notes</span>
            </div>
            <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-700 text-sm overflow-y-auto leading-relaxed">
              {currentSlide?.notes || (
                <span className="text-slate-400 italic">No notes recorded for this slide.</span>
              )}
            </div>
          </div>

          {/* Real-time Engagement Tracker */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="text-xs font-semibold text-slate-600 mb-3 flex items-center gap-1.5">
              <Activity className="size-4 text-emerald-600" />
              <span>Classroom Engagement Analytics</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <span className="text-2xl font-black text-cyan-700 tabular-nums">{totalInteractions}</span>
                <p className="text-[11px] text-slate-500 mt-1">Interactions Logged</p>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <span className="text-2xl font-black text-emerald-700 tabular-nums">{quizPointsEarned}</span>
                <p className="text-[11px] text-slate-500 mt-1">Quiz Points Earned</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Presenter Footer Navigation */}
      <footer className="h-16 bg-white border-t border-slate-200 px-8 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={prevSlide}
            disabled={presentationSlideIndex === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-lg text-xs font-semibold text-slate-700 transition"
          >
            <ChevronLeft className="size-4" />
            <span>Previous Slide</span>
          </button>
          <button
            onClick={nextSlide}
            disabled={presentationSlideIndex === document.slides.length - 1}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition shadow-sm"
          >
            <span>Next Slide</span>
            <ChevronRight className="size-4" />
          </button>
        </div>

        <span className="text-xs text-slate-400 font-medium">
          KinetiQ Presenter View • CvSU-LSHS Local Sync Active
        </span>
      </footer>
    </div>
  );
};
