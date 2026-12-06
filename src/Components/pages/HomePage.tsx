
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
  Home,
  LayoutGrid,
  Settings,
  CircleHelp,
  Search,
  Bell,
  Sparkles,
  FileText,
  ChevronRight,
} from 'lucide-react';
import { createDefaultDocument } from '../../utils/defaultData';
import { WindowControls } from '../common/WindowControls';

export const HomePage: React.FC = () => {
  const {
    setView,
    createNewDocument,
    setDocument,
    document,
    loadKqsFile,
  } = useDocumentStore();

  const kqsInputRef = useRef<HTMLInputElement>(null);

  const handleKqsFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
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
      title: 'Biology',
      subtitle: 'Photosynthesis and Life Sciences',
      subject: 'SCIENCE',
      icon: Atom,
      style: 'bio',
      action: () => {
        setDocument(createDefaultDocument());
        setView('workspace');
      },
    },
    {
      id: 'tmpl_math',
      title: 'Mathematics',
      subtitle: 'Quadratic Functions and Equations',
      subject: 'MATHEMATICS',
      icon: Calculator,
      style: 'math',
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
      title: 'Classroom Quiz',
      subtitle: 'Interactive formative assessment',
      subject: 'ASSESSMENT',
      icon: GraduationCap,
      style: 'quiz',
      action: () => {
        const quizDoc = createDefaultDocument();
        quizDoc.manifest.title = 'Formative Assessment Deck';
        setDocument(quizDoc);
        setView('workspace');
      },
    },
    {
      id: 'tmpl_clean',
      title: 'CvSU Academic',
      subtitle: 'Clean and professional lecture slides',
      subject: 'GENERAL LECTURE',
      icon: BookOpen,
      style: 'academic',
      action: () => {
        createNewDocument('Academic Lecture Deck');
      },
    },
  ];

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden bg-[#f4f6fc] text-slate-800">

      {/* SIDEBAR */}
      <aside className="w-[245px] shrink-0 bg-[#14264a] text-white flex flex-col relative overflow-hidden">

        <div className="absolute -bottom-20 -left-16 w-72 h-72 rounded-full border border-blue-400/10 pointer-events-none" />
        <div className="absolute bottom-0 -left-10 w-64 h-40 bg-blue-500/10 blur-3xl pointer-events-none" />

        {/* Brand */}
        <div className="h-[76px] px-6 flex items-center gap-3 border-b border-white/10 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center text-white font-black text-xl shadow-lg">
            K
          </div>
          <div>
            <h1 className="font-bold text-[17px] tracking-tight">KinetiQ Slides</h1>
            <p className="text-[10px] text-blue-200/70 tracking-[2px] uppercase">
              Teach with creativity
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-4 py-7 space-y-2 relative z-10">

          <button
            onClick={() => setView('home')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-500/35 border border-blue-300/20 text-white font-semibold text-sm"
          >
            <Home size={19} />
            Home
          </button>

          <button
            onClick={() => {
              createNewDocument('New Presentation');
              setView('workspace');
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-blue-100 hover:bg-white/10 transition text-sm"
          >
            <Plus size={20} />
            New Presentation
          </button>

          <button
            onClick={() => kqsInputRef.current?.click()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-blue-100 hover:bg-white/10 transition text-sm"
          >
            <FolderOpen size={19} />
            Open File
          </button>

          <button
            onClick={() => document && setView('home')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-blue-100 hover:bg-white/10 transition text-sm"
          >
            <LayoutGrid size={19} />
            Templates
          </button>

          <button
            onClick={() => setView('workspace')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-blue-100 hover:bg-white/10 transition text-sm"
          >
            <Clock size={19} />
            Recent
          </button>

          <div className="pt-5 mt-5 border-t border-white/10 space-y-2">
            <button
              onClick={() => {}}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-blue-100 hover:bg-white/10 transition text-sm"
            >
              <Settings size={19} />
              Settings
            </button>

            <button
              onClick={() => {}}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-blue-100 hover:bg-white/10 transition text-sm"
            >
              <CircleHelp size={19} />
              Help
            </button>
          </div>
        </nav>

        {/* Sidebar promo */}
        <div className="mt-auto p-4 relative z-10">
          <div className="rounded-2xl border border-blue-300/20 bg-white/5 p-4">
            <Sparkles size={22} className="text-amber-300 mb-3" />
            <h3 className="font-bold text-sm mb-2">
              Create. Inspire. Teach.
            </h3>
            <p className="text-xs leading-relaxed text-blue-100/75">
              Create engaging presentations and bring your lessons to life.
            </p>
            <div className="mt-4 h-px bg-white/20" />
            <p className="text-[10px] text-blue-200/60 mt-3">
              KinetiQ Slides for Educators
            </p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">

        {/* WINDOW BAR */}
        <div
          className="h-10 shrink-0 flex items-center justify-between px-4 bg-white border-b border-slate-200"
          data-tauri-drag-region
        >
          <span className="text-xs text-slate-400 font-medium">
            KinetiQ Slides / Home
          </span>
          <div data-tauri-drag-region="false">
            <WindowControls />
          </div>
        </div>

        {/* TOP HEADER */}
        <header className="h-[76px] shrink-0 flex items-center justify-between px-8 bg-white/80 border-b border-slate-200/80 gap-5">

          <div className="relative max-w-[620px] w-full">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search templates or files..."
              className="w-full h-11 pl-11 pr-4 rounded-full border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm"
            />
          </div>

          <div className="flex items-center gap-5">
            <button
              className="relative text-slate-500 hover:text-blue-700 transition"
              title="Notifications"
            >
              <Bell size={21} />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-400 rounded-full border-2 border-white" />
            </button>

            <div className="w-10 h-10 rounded-full bg-[#19345f] text-white flex items-center justify-center font-bold text-sm">
              T
            </div>
          </div>
        </header>

        {/* SCROLLABLE PAGE */}
        <div className="flex-1 overflow-y-auto p-7 lg:p-8">
          <div className="max-w-[1500px] mx-auto space-y-8">

            {/* WELCOME BANNER */}
            <section className="relative min-h-[250px] rounded-2xl overflow-hidden bg-gradient-to-r from-[#14264a] via-[#1c3969] to-[#315d94] shadow-lg">

              <div className="absolute -right-10 -top-28 w-96 h-96 rounded-full border border-white/10" />
              <div className="absolute right-20 -bottom-48 w-96 h-96 rounded-full border border-white/10" />
              <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-blue-300/10 to-transparent" />

              <div className="relative z-10 p-8 lg:p-10 flex items-center min-h-[250px]">
                <div className="max-w-[590px]">
                  <p className="text-blue-200 text-xs font-semibold tracking-[2px] uppercase mb-3">
                    Your teaching workspace
                  </p>

                  <h2 className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                    Welcome back,{' '}
                    <span className="text-blue-300">Teacher!</span>
                  </h2>

                  <p className="text-blue-100/85 mt-3 text-sm lg:text-base leading-relaxed max-w-lg">
                    Create stunning presentations for your class with
                    KinetiQ Slides. Make every lesson more engaging.
                  </p>

                  <div className="flex flex-wrap gap-3 mt-7">
                    <button
                      onClick={() => {
                        createNewDocument('New Presentation');
                        setView('workspace');
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-white text-[#18345f] px-6 py-3 text-sm font-bold hover:bg-blue-50 transition shadow-md"
                    >
                      <Plus size={19} />
                      New Presentation
                      <ChevronRight size={17} />
                    </button>

                    <button
                      onClick={() => kqsInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-full border border-white/40 text-white px-6 py-3 text-sm font-semibold hover:bg-white/10 transition"
                    >
                      <FolderOpen size={18} />
                      Open File
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* HIDDEN FILE INPUT */}
            <input
              ref={kqsInputRef}
              type="file"
              accept=".kqs,application/zip"
              className="hidden"
              onChange={handleKqsFileSelected}
            />

            {/* TEMPLATE GALLERY */}
            <section>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Sparkles size={20} className="text-blue-600" />
                  <div>
                    <h2 className="text-lg font-bold text-[#172b4d]">
                      Template Gallery
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Start with a template designed for your lessons.
                    </p>
                  </div>
                </div>

                <span className="text-xs font-semibold text-blue-700">
                  Explore templates <ArrowRight size={14} className="inline ml-1" />
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {sampleTemplates.map((tmpl) => {
                  const Icon = tmpl.icon;

                  return (
                    <button
                      key={tmpl.id}
                      onClick={tmpl.action}
                      className="group text-left bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-blue-300 hover:shadow-lg transition-all hover:-translate-y-1"
                    >
                      <div
                        className={`h-[145px] relative overflow-hidden flex items-center justify-center ${
                          tmpl.style === 'bio'
                            ? 'bg-gradient-to-br from-[#14264a] to-[#315d85]'
                            : tmpl.style === 'math'
                            ? 'bg-gradient-to-br from-[#263d62] to-[#49698c]'
                            : tmpl.style === 'quiz'
                            ? 'bg-gradient-to-br from-[#fff1d9] to-[#f6d9aa]'
                            : 'bg-gradient-to-br from-[#e8edf6] to-[#b9c9df]'
                        }`}
                      >
                        <div className="absolute w-40 h-40 rounded-full border border-white/20 -right-12 -bottom-24" />
                        <div className="absolute w-32 h-32 rounded-full border border-white/20 -left-12 -top-20" />

                        <div className={`relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center ${
                          tmpl.style === 'quiz'
                            ? 'bg-white/80 text-amber-600'
                            : tmpl.style === 'academic'
                            ? 'bg-white text-[#25446e]'
                            : 'bg-white/15 text-white'
                        }`}>
                          <Icon size={34} strokeWidth={1.6} />
                        </div>

                        <span className={`absolute bottom-4 left-4 text-xs font-bold tracking-wide ${
                          tmpl.style === 'quiz' || tmpl.style === 'academic'
                            ? 'text-[#172b4d]'
                            : 'text-white'
                        }`}>
                          {tmpl.title}
                        </span>
                      </div>

                      <div className="p-4">
                        <span className="text-[9px] font-bold tracking-widest text-blue-700">
                          {tmpl.subject}
                        </span>

                        <p className="font-bold text-sm text-[#172b4d] mt-1">
                          {tmpl.title}
                        </p>

                        <p className="text-xs text-slate-500 mt-1 leading-relaxed min-h-[32px]">
                          {tmpl.subtitle}
                        </p>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-700">
                          <span>Use Template</span>
                          <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* RECENT PRESENTATIONS */}
            <section>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Clock size={19} className="text-blue-600" />
                  <h2 className="text-lg font-bold text-[#172b4d]">
                    Recent Presentations
                  </h2>
                </div>

                <button
                  onClick={() => setView('workspace')}
                  className="text-xs font-semibold text-blue-700 hover:text-blue-900"
                >
                  View All <ArrowRight size={14} className="inline ml-1" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                <button
                  onClick={() => setView('workspace')}
                  className="text-left bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-blue-300 transition group"
                >
                  <div className="h-[115px] bg-gradient-to-br from-[#e5f0e7] to-[#c9dfd0] flex items-center justify-center relative">
                    <BookOpen size={38} className="text-emerald-800/60" />
                    <span className="absolute bottom-3 left-4 text-sm font-bold text-[#244c38]">
                      Lesson Plan
                    </span>
                  </div>
                  <div className="p-3 flex items-center gap-3">
                    <FileText size={19} className="text-blue-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-700 truncate">
                        {document.manifest.title}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Current presentation
                      </p>
                    </div>
                    <ArrowRight size={15} className="ml-auto text-slate-400 group-hover:text-blue-600" />
                  </div>
                </button>

                <button
                  onClick={() => setView('workspace')}
                  className="text-left bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-blue-300 transition group"
                >
                  <div className="h-[115px] bg-gradient-to-br from-[#1a3159] to-[#42648d] flex items-center justify-center relative">
                    <GraduationCap size={38} className="text-white/70" />
                    <span className="absolute bottom-3 left-4 text-sm font-bold text-white">
                      Classroom Management
                    </span>
                  </div>
                  <div className="p-3 flex items-center gap-3">
                    <FileText size={19} className="text-blue-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-700 truncate">
                        Classroom Management
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Sample presentation
                      </p>
                    </div>
                    <ArrowRight size={15} className="ml-auto text-slate-400 group-hover:text-blue-600" />
                  </div>
                </button>

                <button
                  onClick={() => setView('workspace')}
                  className="text-left bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-blue-300 transition group"
                >
                  <div className="h-[115px] bg-gradient-to-br from-[#fff0e4] to-[#f5d0b8] flex items-center justify-center relative">
                    <Layers size={38} className="text-orange-800/60" />
                    <span className="absolute bottom-3 left-4 text-sm font-bold text-[#703d27]">
                      Research Methods
                    </span>
                  </div>
                  <div className="p-3 flex items-center gap-3">
                    <FileText size={19} className="text-blue-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-700 truncate">
                        Research Methods
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Sample presentation
                      </p>
                    </div>
                    <ArrowRight size={15} className="ml-auto text-slate-400 group-hover:text-blue-600" />
                  </div>
                </button>

                <button
                  onClick={() => setView('workspace')}
                  className="text-left bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-blue-300 transition group"
                >
                  <div className="h-[115px] bg-gradient-to-br from-[#1b3157] to-[#315d94] flex items-center justify-center relative">
                    <Atom size={38} className="text-blue-100/80" />
                    <span className="absolute bottom-3 left-4 text-sm font-bold text-white">
                      STEM Education
                    </span>
                  </div>
                  <div className="p-3 flex items-center gap-3">
                    <FileText size={19} className="text-blue-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-700 truncate">
                        STEM Education
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Sample presentation
                      </p>
                    </div>
                    <ArrowRight size={15} className="ml-auto text-slate-400 group-hover:text-blue-600" />
                  </div>
                </button>

              </div>
            </section>

            {/* FOOTER */}
            <footer className="text-center text-[11px] text-slate-400 py-3">
              KinetiQ Slides · Designed for better teaching and learning
            </footer>

          </div>
        </div>
      </main>
    </div>
  );
};
