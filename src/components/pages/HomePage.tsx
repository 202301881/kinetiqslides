import React, { useRef } from 'react';
import { useDocumentStore } from '../../store/useDocumentStore';
import {
  Plus,
  ArrowRight,
  Clock,
  Layers,
  BookOpen,
  GraduationCap,
  Atom,
  Calculator,
  FolderOpen,
} from 'lucide-react';
import { createDefaultDocument } from '../../utils/defaultData';
import { cn } from '../../utils/cn';
import { WindowControls } from '../common/WindowControls';

export const HomePage: React.FC = () => {
  const { setView, createNewDocument, setDocument, document, loadKqsFile } = useDocumentStore();
  const kqsInputRef = useRef<HTMLInputElement>(null);

  const handleKqsFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await loadKqsFile(file);
      setView('workspace');
      e.target.value = '';
    }
  };

  const sampleTemplates = [
    {
      id: 'tmpl_bio',
      title: 'STEM Biology: Photosynthesis',
      subject: 'Biology',
      icon: Atom,
      color: 'bg-emerald-600 text-white',
      badgeClass: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
      description: 'Photosystems, chemical equations, and formative concept checks.',
      action: () => {
        setDocument(createDefaultDocument());
        setView('workspace');
      },
    },
    {
      id: 'tmpl_math',
      title: 'Mathematics: Quadratic Functions',
      subject: 'Mathematics',
      icon: Calculator,
      color: 'bg-blue-600 text-white',
      badgeClass: 'bg-blue-50 text-blue-800 border border-blue-200',
      description: 'Dynamic formula variables, equation validation, and tables.',
      action: () => {
        const mathDoc = createDefaultDocument();
        mathDoc.manifest.title = 'Mathematics: Quadratic Functions';
        mathDoc.slides[0].title = 'Quadratic Functions & Parabolas';
        mathDoc.slides[0].elements[1] = {
          ...mathDoc.slides[0].elements[1],
          content: 'Quadratic Equations:\nf(x) = ax² + bx + c',
          textColor: '#0f172a',
        } as any;
        setDocument(mathDoc);
        setView('workspace');
      },
    },
    {
      id: 'tmpl_quiz',
      title: 'Classroom Formative Quiz Deck',
      subject: 'Formative Assessment',
      icon: GraduationCap,
      color: 'bg-amber-600 text-white',
      badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200',
      description: 'Multiple-choice interactive cards with instantaneous engagement scoring.',
      action: () => {
        const quizDoc = createDefaultDocument();
        quizDoc.manifest.title = 'Formative Assessment Deck';
        setDocument(quizDoc);
        setView('workspace');
      },
    },
    {
      id: 'tmpl_clean',
      title: 'CvSU Academic Minimal',
      subject: 'General Lecture',
      icon: BookOpen,
      color: 'bg-slate-700 text-white',
      badgeClass: 'bg-slate-100 text-slate-800 border border-slate-200',
      description: 'Clean, high-contrast academic layout for secondary classroom discussions.',
      action: () => {
        createNewDocument('Academic Lecture Deck');
      },
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-slate-50 text-slate-800 overflow-hidden select-none">
      {/* Subtle Academic Heritage Top Accent Line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-emerald-800 via-emerald-700 to-amber-600/80 shrink-0" />

      {/* Frameless Window Titlebar */}
      <div
        className="h-9 px-3 flex items-center justify-between border-b border-slate-200/80 text-xs bg-slate-50/90 shrink-0 select-none"
        data-tauri-drag-region
      >
        <div className="flex items-center gap-2.5" data-tauri-drag-region="false">
          <div className="size-6 rounded-md bg-emerald-800 text-amber-300 font-black flex items-center justify-center text-xs shadow-xs border border-emerald-900/40">
            K
          </div>
          <span className="text-slate-900 font-bold tracking-tight text-xs">KinetiQ Slides</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-500 font-medium text-xs">Templates &amp; Launcher</span>
        </div>

        <div className="flex-1 h-full min-w-4" data-tauri-drag-region />

        <div className="flex items-center h-full" data-tauri-drag-region="false">
          <WindowControls />
        </div>
      </div>

      {/* Main Home Scrollable Area */}
      <div className="flex-1 overflow-y-auto p-10">
        <div className="w-95% mx-auto space-y-10">
          {/* Top Banner */}
          <header className="flex items-center justify-between border-b border-slate-200 pb-8">
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight text-balance">
                KinetiQ Slides
              </h1>
              <p className="text-slate-500 text-sm mt-1.5 text-pretty">
                Offline-first dynamic presentation software featuring native interactive classroom triggers.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => kqsInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 bg-white hover:bg-slate-100 text-slate-800 font-semibold transition border border-slate-200 shadow-beautiful-sm text-sm cursor-pointer"
                title="Open Offline .kqs Presentation"
              >
                <FolderOpen className="size-4 text-emerald-700" />
                <span>Open .kqs</span>
              </button>
              <button
                onClick={() => {
                  createNewDocument('New Presentation');
                  setView('workspace');
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 bg-emerald-800 text-white font-bold hover:bg-emerald-700 active:bg-emerald-900 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/60 shadow-beautiful-sm text-sm cursor-pointer border border-emerald-900/60"
              >
                <Plus className="size-4" />
                <span>Blank Presentation</span>
              </button>
              <button
                onClick={() => setView('workspace')}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 bg-white hover:bg-slate-100 text-slate-800 font-semibold transition border border-slate-200 shadow-beautiful-sm text-sm cursor-pointer"
              >
                <span>Back to Editor</span>
                <ArrowRight className="size-4" />
              </button>
            </div>
          </header>

          {/* Hidden File Input for .kqs Ingestion */}
          <input
            ref={kqsInputRef}
            type="file"
            accept=".kqs,application/zip"
            className="hidden"
            onChange={handleKqsFileSelected}
          />

        {/* Master Template Gallery */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Subject-Specific Master Templates</h2>
            <span className="text-xs text-slate-500">Read-only master copies (creates editable instance)</span>
          </div>

          <div className="grid grid-cols-4 gap-5">
            {sampleTemplates.map((tmpl) => {
              const Icon = tmpl.icon;
              return (
                <div
                  key={tmpl.id}
                  onClick={tmpl.action}
                  className="group bg-white border border-slate-200 hover:border-cyan-500 rounded-2xl overflow-hidden p-5 flex flex-col justify-between transition cursor-pointer shadow-beautiful-md hover:-translate-y-0.5"
                >
                  <div>
                    <div
                      className={cn('size-11 rounded-xl flex items-center justify-center mb-4 shadow-beautiful-sm', tmpl.color)}
                    >
                      <Icon className="size-5" />
                    </div>
                    <span className={cn('text-[10px] font-mono font-semibold px-2 py-0.5 rounded', tmpl.badgeClass)}>
                      {tmpl.subject}
                    </span>
                    <h3 className="font-bold text-slate-900 text-base mt-2.5 group-hover:text-cyan-700 transition text-balance">
                      {tmpl.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed text-pretty">
                      {tmpl.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 group-hover:text-cyan-700 font-medium">
                    <span>Use Template</span>
                    <ArrowRight className="size-3.5" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Projects List */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 tracking-tight">
            <Clock className="size-4 text-cyan-600" />
            <span>Active Presentation Files</span>
          </h2>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 shadow-beautiful-md">
            <div
              onClick={() => setView('workspace')}
              className="p-4 flex items-center justify-between hover:bg-slate-50 transition cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="size-10 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700 font-bold shadow-beautiful-sm">
                  <Layers className="size-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-sm">{document.manifest.title}</h4>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {document.slides.length} slides • Last modified {new Date(document.manifest.updatedAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <button className="px-3 py-1.5 bg-slate-100 group-hover:bg-cyan-600 group-hover:text-white text-slate-700 rounded-lg text-xs font-semibold transition">
                Open in Workspace
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
);
};
