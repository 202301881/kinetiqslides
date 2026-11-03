import { useEffect } from 'react';
import { useDocumentStore } from './store/useDocumentStore';
import { RibbonBar } from './components/ribbon/RibbonBar';
import { SlideThumbnailSidebar } from './components/sidebar/SlideThumbnailSidebar';
import { SlideCanvas } from './components/canvas/SlideCanvas';
import { PropertyInspector } from './components/inspector/PropertyInspector';
import { StatusBar } from './components/statusbar/StatusBar';
import { FullscreenPresentation } from './components/presentation/FullscreenPresentation';
import { PresenterView } from './components/presentation/PresenterView';
import { HomePage } from './components/pages/HomePage';
import { BackstagePage } from './components/pages/BackstagePage';
import { FrameEditor } from './components/frame/FrameEditor';
import './App.css';

export function App() {
  const { currentView, presentationMode } = useDocumentStore();

  // Hardlock minimum window size to 1/4 of monitor size
  useEffect(() => {
    async function enforceMinWindowSize() {
      try {
        const { getCurrentWindow, LogicalSize, currentMonitor, primaryMonitor } = await import('@tauri-apps/api/window');
        const win = getCurrentWindow();
        const monitor = (await currentMonitor()) || (await primaryMonitor());
        if (monitor) {
          // Minimum plausible size: 1/4 of monitor dimensions (half width, half height = 1/4 screen area)
          const minLogicalW = Math.max(640, Math.round((monitor.size.width * 0.5) / monitor.scaleFactor));
          const minLogicalH = Math.max(480, Math.round((monitor.size.height * 0.5) / monitor.scaleFactor));
          await win.setMinSize(new LogicalSize(minLogicalW, minLogicalH));
        } else {
          await win.setMinSize(new LogicalSize(800, 540));
        }
      } catch {
        // Ignored when running outside Tauri environment
      }
    }

    enforceMinWindowSize();
  }, []);

  // 1. Fullscreen Presentation Mode
  if (presentationMode === 'fullscreen') {
    return <FullscreenPresentation />;
  }

  // 2. Dual Presenter Mode
  if (presentationMode === 'presenter') {
    return <PresenterView />;
  }

  // 3. Homepage / Template Gallery View
  if (currentView === 'home') {
    return (
      <div className="w-screen h-dvh flex flex-col bg-slate-50 text-slate-900 overflow-hidden border border-slate-300/80">
        <HomePage />
      </div>
    );
  }

  // 4. Backstage / Save & Export View
  if (currentView === 'backstage') {
    return (
      <div className="w-screen h-dvh flex flex-col bg-slate-50 text-slate-900 overflow-hidden border border-slate-300/80">
        <BackstagePage />
      </div>
    );
  }

  // 5. Dedicated Scrollable Frame Editor
  if (currentView === 'frame_editor') {
    return <FrameEditor />;
  }

  // 6. Main Authoring Workspace (Clean Light Mode)
  return (
    <div className="w-screen h-dvh flex flex-col bg-slate-100 text-slate-900 overflow-hidden border border-slate-300/80">
      {/* Top Ribbon Bar */}
      <RibbonBar />

      {/* Main Authoring Station */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Thumbnails Panel */}
        <SlideThumbnailSidebar />

        {/* Central 16:9 Scaled Canvas */}
        <SlideCanvas />

        {/* Right Property & Function Inspector */}
        <PropertyInspector />
      </div>

      {/* Bottom Status Bar */}
      <StatusBar />
    </div>
  );
}

export default App;
