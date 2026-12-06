/**
 * KinetiQ Slides - Native .kqs Presentation Archiver & Progressive Hydration Engine
 * Compliant with ISO/IEC 25010 Offline Reliability & High-Efficiency Media Storage
 */

import { zip, unzip, strToU8, strFromU8 } from 'fflate';
import { PresentationDocument, AssetMetadata } from '../types/schema';
import { mediaRegistry } from './mediaRegistry';

export interface ImportKqsOptions {
  /**
   * Stage 1 Callback: Fired immediately when manifest and slide nodes are unpacked.
   * Allows the UI and presentation canvas to render light entities within milliseconds.
   */
  onStage1Loaded?: (doc: PresentationDocument) => void;

  /**
   * Stage 2 Callback: Progressively fired as each heavy media entity hydrates in the background.
   */
  onMediaProgress?: (loaded: number, total: number, assetName: string) => void;
}

/**
 * Packages the active PresentationDocument into a compressed .kqs binary archive.
 * Light document structure is serialized to JSON; binary media is stored in separate media/ entries.
 */
export async function exportKqsPresentation(doc: PresentationDocument): Promise<Blob> {
  const zipEntries: Record<string, Uint8Array> = {};

  // 1. Pack Manifest (Metadata & ISO Header)
  const manifestData = {
    ...doc.manifest,
    updatedAt: new Date().toISOString(),
  };
  zipEntries['manifest.json'] = strToU8(JSON.stringify(manifestData, null, 2));

  // 2. Prepare Clean Asset Registry (without runtime blob: URLs)
  const cleanAssets: Record<string, AssetMetadata> = {};
  for (const [id, meta] of Object.entries(doc.assets || {})) {
    const ext = meta.originalName.split('.').pop() || 'bin';
    cleanAssets[id] = {
      id: meta.id,
      originalName: meta.originalName,
      mimeType: meta.mimeType,
      sizeBytes: meta.sizeBytes,
      localPath: meta.localPath || `media/${id}.${ext}`,
      status: 'ready',
    };
  }

  // 3. Pack Presentation Structure (Slides, Elements, Variables, Settings)
  const presentationData = {
    formatVersion: '1.0.0',
    settings: doc.settings,
    slides: doc.slides,
    assets: cleanAssets,
    variables: doc.variables,
  };
  zipEntries['presentation.json'] = strToU8(JSON.stringify(presentationData, null, 2));

  // 4. Gather & Pack Binary Media Entities
  for (const [id, meta] of Object.entries(cleanAssets)) {
    const binary = await mediaRegistry.getAssetBinary(id);
    if (binary) {
      zipEntries[meta.localPath] = binary;
    }
  }

  // 5. Asynchronously compress ZIP archive with fflate
  return new Promise((resolve, reject) => {
    zip(zipEntries, { level: 6 }, (err, data) => {
      if (err) {
        return reject(new Error(`Failed to compress .kqs presentation: ${err.message}`));
      }
      resolve(new Blob([data as any], { type: 'application/x-kinetiq-slides' }));
    });
  });
}

/**
 * Progressively imports and hydrates a .kqs presentation archive.
 * - Stage 1: Unpacks JSON structure and renders light elements immediately.
 * - Stage 2: Streams heavy media entities in the background without UI blocking.
 */
export async function importKqsPresentation(
  fileData: File | Blob | ArrayBuffer | Uint8Array,
  options?: ImportKqsOptions
): Promise<PresentationDocument> {
  let uint8Array: Uint8Array;

  if (fileData instanceof Uint8Array) {
    uint8Array = fileData;
  } else if (fileData instanceof ArrayBuffer) {
    uint8Array = new Uint8Array(fileData);
  } else {
    const buffer = await fileData.arrayBuffer();
    uint8Array = new Uint8Array(buffer);
  }

  return new Promise((resolve, reject) => {
    unzip(uint8Array, async (err, unzipped) => {
      if (err) {
        return reject(new Error(`Failed to read .kqs archive container: ${err.message}`));
      }

      try {
        // =========================================================================
        // STAGE 1: Instant Light Entities Unpack (< 50ms)
        // =========================================================================

        // 1. Read Manifest
        let manifest: any = {
          formatVersion: '1.0.0',
          id: `doc_${Date.now()}`,
          title: 'Imported Presentation',
          author: 'CvSU Faculty',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          appVersion: '1.0.0',
        };

        if (unzipped['manifest.json']) {
          const manifestStr = strFromU8(unzipped['manifest.json']);
          manifest = JSON.parse(manifestStr);
        }

        // 2. Read Presentation Nodes
        let docData: any = {};
        if (unzipped['presentation.json']) {
          docData = JSON.parse(strFromU8(unzipped['presentation.json']));
        } else if (unzipped['slides.json']) {
          // Backward compatibility with early prototype format
          docData = JSON.parse(strFromU8(unzipped['slides.json']));
        }

        const assets: Record<string, AssetMetadata> = docData.assets || {};

        // Mark all registered assets as 'loading' so placeholders can render cleanly
        for (const assetId of Object.keys(assets)) {
          assets[assetId] = {
            ...assets[assetId],
            status: 'loading',
          };
        }

        const stage1Doc: PresentationDocument = {
          manifest,
          settings: docData.settings || {
            aspectRatio: '16:9',
            dimensions: { width: 1920, height: 1080 },
            theme: 'light',
            autoSaveIntervalMs: 30000,
            locale: 'en-PH',
          },
          slides: docData.slides || [],
          assets,
          variables: docData.variables || {},
        };

        // Notify Stage 1 completion immediately!
        if (options?.onStage1Loaded) {
          options.onStage1Loaded(stage1Doc);
        }

        // =========================================================================
        // STAGE 2: Progressive Background Media Hydration
        // =========================================================================

        const mediaFiles = Object.keys(unzipped).filter(
          (path) => path.startsWith('media/') || path.startsWith('assets/')
        );
        const totalMedia = mediaFiles.length;
        let loadedCount = 0;

        for (const filePath of mediaFiles) {
          const fileBytes = unzipped[filePath];
          if (!fileBytes || fileBytes.length === 0) continue;

          // Extract asset ID from file path e.g. "media/asset_123.mp4"
          const fileName = filePath.split('/').pop() || '';
          const assetId = fileName.split('.')[0];
          const extension = fileName.split('.').pop() || '';

          // Determine MIME type
          let mimeType = 'application/octet-stream';
          if (['jpg', 'jpeg'].includes(extension)) mimeType = 'image/jpeg';
          else if (extension === 'png') mimeType = 'image/png';
          else if (extension === 'webp') mimeType = 'image/webp';
          else if (extension === 'svg') mimeType = 'image/svg+xml';
          else if (extension === 'mp4') mimeType = 'video/mp4';
          else if (extension === 'webm') mimeType = 'video/webm';
          else if (['mp3', 'mpeg'].includes(extension)) mimeType = 'audio/mpeg';
          else if (extension === 'wav') mimeType = 'audio/wav';
          else if (extension === 'ogg') mimeType = 'audio/ogg';

          const existingMeta = stage1Doc.assets[assetId];
          const originalName = existingMeta?.originalName || fileName;

          // Register in runtime Media Registry
          const registeredMeta = await mediaRegistry.registerAsset(assetId, fileBytes, {
            name: originalName,
            mimeType: existingMeta?.mimeType || mimeType,
          });

          // Update asset status
          stage1Doc.assets[assetId] = registeredMeta;
          loadedCount++;

          if (options?.onMediaProgress) {
            options.onMediaProgress(loadedCount, totalMedia, originalName);
          }
        }

        resolve(stage1Doc);
      } catch (parseErr: any) {
        reject(new Error(`Failed to parse presentation JSON data: ${parseErr.message}`));
      }
    });
  });
}

