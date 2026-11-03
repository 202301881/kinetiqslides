import React, { useState } from 'react';
import { useDocumentStore } from '../../store/useDocumentStore';
import {
  ArrowLeft,
  Save,
  FileDown,
  Info,
  Settings,
  HardDrive,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';
import { exportKqsPresentation } from '../../utils/kqsArchiver';
import pptxgen from 'pptxgenjs';
import jsPDF from 'jspdf';
import { cn } from '../../utils/cn';
import { WindowControls } from '../common/WindowControls';

type BackstageTab = 'info' | 'save' | 'export' | 'settings';

export const BackstagePage: React.FC = () => {
  const { document, setView, updateManifest, updateSettings } = useDocumentStore();
  const [activeTab, setActiveTab] = useState<BackstageTab>('save');
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // 1. Export as Native .kqs File (Progressive packaging with binary media isolation)
  const handleSaveKQS = async () => {
    try {
      setExportStatus('Packaging .kqs presentation file and media assets...');

      const blob = await exportKqsPresentation(document);
      const url = URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = url;
      a.download = `${document.manifest.title.replace(/\s+/g, '_') || 'presentation'}.kqs`;
      a.click();
      URL.revokeObjectURL(url);

      setExportStatus('✅ Successfully saved progressive .kqs presentation file!');
      setTimeout(() => setExportStatus(null), 4000);
    } catch (err: any) {
      setExportStatus(`❌ Error saving file: ${err.message}`);
    }
  };

  // 2. Export as Bare PPTX
  const handleExportPPTX = async () => {
    try {
      setExportStatus('Generating bare PPTX presentation...');
      const pptx = new pptxgen();

      pptx.title = document.manifest.title;
      pptx.author = document.manifest.author;
      pptx.company = 'CvSU-LSHS';

      document.slides.forEach((slide) => {
        const pptSlide = pptx.addSlide();
        pptSlide.background = { color: slide.backgroundColor.replace('#', '') || 'FFFFFF' };

        slide.elements.forEach((el) => {
          const scaleX = 10 / 1920;
          const scaleY = 5.625 / 1080;

          if (el.type === 'text') {
            pptSlide.addText(el.content, {
              x: el.x * scaleX,
              y: el.y * scaleY,
              w: el.width * scaleX,
              h: el.height * scaleY,
              fontSize: Math.round(el.fontSize * 0.75),
              color: el.textColor?.replace('#', '') || '0F172A',
              align: el.textAlign || 'left',
              bold: el.fontWeight === 'bold',
            });
          } else if (el.type === 'shape') {
            pptSlide.addShape(pptx.ShapeType.rect, {
              x: el.x * scaleX,
              y: el.y * scaleY,
              w: el.width * scaleX,
              h: el.height * scaleY,
              fill: { color: el.fillColor.replace('#', '') || 'E0F2FE' },
              line: { color: el.strokeColor.replace('#', '') || '0284C7', width: el.strokeWidth },
            });
          }
        });
      });

      await pptx.writeFile({
        fileName: `${document.manifest.title.replace(/\s+/g, '_')}_bare.pptx`,
      });

      setExportStatus('✅ Successfully exported bare PPTX file!');
      setTimeout(() => setExportStatus(null), 4000);
    } catch (err: any) {
      setExportStatus(`❌ Error exporting PPTX: ${err.message}`);
    }
  };

  // 3. Export as PDF
  const handleExportPDF = () => {
    try {
      setExportStatus('Rendering PDF presentation document...');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [960, 540],
      });

      document.slides.forEach((slide, idx) => {
        if (idx > 0) pdf.addPage([960, 540], 'landscape');

        pdf.setFillColor(slide.backgroundColor || '#ffffff');
        pdf.rect(0, 0, 960, 540, 'F');

        slide.elements.forEach((el) => {
          if (el.type === 'text') {
            pdf.setTextColor(el.textColor || '#0f172a');
            pdf.setFontSize(Math.max(10, Math.round(el.fontSize * 0.4)));
            pdf.text(el.content, el.x * 0.5, (el.y + el.fontSize) * 0.5);
          }
        });
      });

      pdf.save(`${document.manifest.title.replace(/\s+/g, '_')}.pdf`);
      setExportStatus('✅ Successfully exported PDF presentation!');
      setTimeout(() => setExportStatus(null), 4000);
    } catch (err: any) {
      setExportStatus(`❌ Error exporting PDF: ${err.message}`);
    }
  };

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
          <span className="text-slate-500 font-medium text-xs">Backstage Management</span>
        </div>

        <div className="flex-1 h-full min-w-4" data-tauri-drag-region />

        <div className="flex items-center h-full" data-tauri-drag-region="false">
          <WindowControls />
        </div>
      </div>

      {/* Main Backstage Content Strip */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Backstage Navigation Menu */}
        <nav className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col justify-between shrink-0 shadow-sm">
          <div className="space-y-6">
            <button
              onClick={() => setView('workspace')}
              className="inline-flex items-center gap-2 text-emerald-800 hover:text-emerald-950 font-bold text-xs uppercase tracking-wider mb-6 cursor-pointer"
            >
              <ArrowLeft className="size-4" />
              <span>Return to Editor</span>
            </button>

            <div className="space-y-1.5">
              <button
                onClick={() => setActiveTab('save')}
                className={cn(
                  'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition text-left cursor-pointer',
                  activeTab === 'save'
                    ? 'bg-emerald-800 text-white font-bold shadow-xs'
                    : 'text-slate-700 hover:bg-emerald-50/50 hover:text-emerald-900'
                )}
              >
                <Save className="size-4" />
                <span>Save Presentation (.kqs)</span>
              </button>

              <button
                onClick={() => setActiveTab('export')}
                className={cn(
                  'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition text-left cursor-pointer',
                  activeTab === 'export'
                    ? 'bg-emerald-800 text-white font-bold shadow-xs'
                    : 'text-slate-700 hover:bg-emerald-50/50 hover:text-emerald-900'
                )}
              >
              <FileDown className="size-4" />
              <span>Export To (PDF / PPTX)</span>
            </button>

            <button
              onClick={() => setActiveTab('info')}
              className={cn(
                'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition text-left cursor-pointer',
                activeTab === 'info'
                  ? 'bg-emerald-800 text-white font-bold shadow-xs'
                  : 'text-slate-700 hover:bg-emerald-50/50 hover:text-emerald-900'
              )}
            >
              <Info className="size-4" />
              <span>Presentation Information</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={cn(
                'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition text-left cursor-pointer',
                activeTab === 'settings'
                  ? 'bg-emerald-800 text-white font-bold shadow-xs'
                  : 'text-slate-700 hover:bg-emerald-50/50 hover:text-emerald-900'
              )}
            >
              <Settings className="size-4" />
              <span>System Settings</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Right Content Panel */}
      <main className="flex-1 p-12 overflow-y-auto">
        <div className="max-w-3xl space-y-8">
          {/* Status Message */}
          {exportStatus && (
            <div className="p-4 rounded-xl bg-white border border-cyan-500/50 text-cyan-800 text-sm font-semibold flex items-center gap-2 shadow-sm">
              <CheckCircle2 className="size-4 text-cyan-600" />
              <span>{exportStatus}</span>
            </div>
          )}

          {/* TAB: SAVE PRESENTATION (.KQS) */}
          {activeTab === 'save' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  Save Native Presentation (.kqs)
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  KinetiQ Media Slide package bundles all slides, interactive regex components, quiz models, and media offline.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-beautiful-md">
                <div className="flex items-center gap-4">
                  <div className="size-14 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700">
                    <HardDrive className="size-7" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">
                      {document.manifest.title}.kqs
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Full-fidelity format preserving triggers, animations, and student response states.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <button
                    onClick={handleSaveKQS}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-sm transition shadow-beautiful-sm cursor-pointer"
                  >
                    <Save className="size-4" />
                    <span>Save to Local Disk</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: EXPORT TO */}
          {activeTab === 'export' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Export Presentation</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Convert presentation to industry standard formats for handouts or PowerPoint compatibility.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-5">
                {/* PDF Export */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-beautiful-md">
                  <div>
                    <FileText className="size-8 text-rose-600 mb-3" />
                    <h3 className="font-bold text-slate-900 text-base">Finalized PDF Document</h3>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                      High-resolution document suitable for student handouts, classroom printing, or archiving.
                    </p>
                  </div>
                  <button
                    onClick={handleExportPDF}
                    className="mt-6 w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs transition cursor-pointer"
                  >
                    Export PDF
                  </button>
                </div>

                {/* PPTX Export */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-beautiful-md">
                  <div>
                    <FileSpreadsheet className="size-8 text-amber-600 mb-3" />
                    <h3 className="font-bold text-slate-900 text-base">Bare Microsoft PowerPoint (.pptx)</h3>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                      Exports structural slides, shapes, typography, and layout for Microsoft PowerPoint fallback.
                    </p>
                  </div>
                  <button
                    onClick={handleExportPPTX}
                    className="mt-6 w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs transition cursor-pointer"
                  >
                    Export PPTX
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: PRESENTATION INFO */}
          {activeTab === 'info' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Document Information</h2>
                <p className="text-slate-500 text-sm mt-1">Project metadata and thesis filing attributes.</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs shadow-beautiful-md">
                <div>
                  <label className="text-slate-600 font-semibold">Title</label>
                  <input
                    type="text"
                    value={document.manifest.title}
                    onChange={(e) => updateManifest({ title: e.target.value })}
                    className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-slate-600 font-semibold">Author / Faculty</label>
                  <input
                    type="text"
                    value={document.manifest.author}
                    onChange={(e) => updateManifest({ author: e.target.value })}
                    className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-slate-600 font-semibold">Subject / Academic Area</label>
                  <input
                    type="text"
                    value={document.manifest.subject || ''}
                    onChange={(e) => updateManifest({ subject: e.target.value })}
                    className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:border-cyan-500"
                  />
                </div>
              </div>
            </div>
          )}
          {/* TAB: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">System Settings</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Adjust interface theme, autosave interval, and authoring canvas.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs shadow-beautiful-md">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-800">Auto-save Interval</h4>
                    <p className="text-slate-500 text-[11px]">Periodically snapshots project state</p>
                  </div>
                  <select
                    value={document.settings.autoSaveIntervalMs}
                    onChange={(e) => updateSettings({ autoSaveIntervalMs: Number(e.target.value) })}
                    className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-800 focus:bg-white focus:border-cyan-500"
                  >
                    <option value={15000}>15 Seconds</option>
                    <option value={30000}>30 Seconds (Default)</option>
                    <option value={60000}>1 Minute</option>
                    <option value={0}>Off</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  </div>
);
};