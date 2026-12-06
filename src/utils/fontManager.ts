/**
 * KinetiQ Slides - Font Family System & Preset Manager
 * Dynamically queries system-installed local fonts via Chromium/WebView2 queryLocalFonts API,
 * with graceful fallback to standard academic & secondary classroom presets.
 */

export const PRESET_FONTS = [
  'Inter',
  'Arial',
  'Calibri',
  'Cambria',
  'Comic Sans MS',
  'Consolas',
  'Courier New',
  'Georgia',
  'Impact',
  'Lucida Console',
  'Palatino Linotype',
  'Segoe UI',
  'Tahoma',
  'Times New Roman',
  'Trebuchet MS',
  'Verdana',
  'Roboto',
  'Open Sans',
  'Montserrat',
];

export async function fetchSystemAndPresetFonts(): Promise<string[]> {
  const fontSet = new Set<string>(PRESET_FONTS);

  // Check for modern Chromium / WebView2 Local Font Access API
  if (typeof window !== 'undefined' && 'queryLocalFonts' in window) {
    try {
      const localFonts: any[] = await (window as any).queryLocalFonts();
      if (Array.isArray(localFonts)) {
        localFonts.forEach((f) => {
          if (f.family && typeof f.family === 'string') {
            fontSet.add(f.family);
          }
        });
      }
    } catch {
      // Graceful fallback to comprehensive preset list
    }
  }

  return Array.from(fontSet).sort((a, b) => a.localeCompare(b));
}

