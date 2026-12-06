/**
 * KinetiQ Slides - Runtime Media Pool & Asset Registry
 * High-performance, memory-safe binary asset manager for offline presentations.
 */

import { AssetId, AssetMetadata } from '../types/schema';

interface MediaEntry {
  blob: Blob;
  objectUrl: string;
  uint8Array?: Uint8Array;
  metadata: {
    name: string;
    mimeType: string;
    size: number;
  };
}

class MediaRegistryManager {
  private pool: Map<AssetId, MediaEntry> = new Map();

  /**
   * Register a new or hydrated binary asset into the runtime object pool.
   */
  public async registerAsset(
    assetId: AssetId,
    data: Uint8Array | Blob,
    metadata: { name: string; mimeType: string }
  ): Promise<AssetMetadata> {
    // Revoke any existing object URL if this asset is being updated
    if (this.pool.has(assetId)) {
      const existing = this.pool.get(assetId)!;
      URL.revokeObjectURL(existing.objectUrl);
    }

    let blob: Blob;
    let uint8Array: Uint8Array | undefined;

    if (data instanceof Blob) {
      blob = data;
      // Asynchronously extract Uint8Array for packaging readiness
      const arrayBuffer = await data.arrayBuffer();
      uint8Array = new Uint8Array(arrayBuffer);
    } else {
      uint8Array = data;
      blob = new Blob([data as any], { type: metadata.mimeType });
    }

    const objectUrl = URL.createObjectURL(blob);
    const extension = metadata.name.split('.').pop() || 'bin';
    const localPath = `media/${assetId}.${extension}`;

    this.pool.set(assetId, {
      blob,
      objectUrl,
      uint8Array,
      metadata: {
        name: metadata.name,
        mimeType: metadata.mimeType,
        size: blob.size,
      },
    });

    return {
      id: assetId,
      originalName: metadata.name,
      mimeType: metadata.mimeType,
      sizeBytes: blob.size,
      localPath,
      dataUrl: objectUrl,
      status: 'ready',
    };
  }

  /**
   * Retrieve the raw media entry (blob, objectUrl, metadata).
   */
  public getAsset(assetId: AssetId): MediaEntry | undefined {
    return this.pool.get(assetId);
  }

  /**
   * Retrieve the active object URL (`blob:...`) for an asset.
   */
  public getAssetBlobUrl(assetId: AssetId): string | undefined {
    return this.pool.get(assetId)?.objectUrl;
  }

  /**
   * Retrieve binary Uint8Array bytes for an asset (for ZIP packaging).
   */
  public async getAssetBinary(assetId: AssetId): Promise<Uint8Array | undefined> {
    const entry = this.pool.get(assetId);
    if (!entry) return undefined;

    if (entry.uint8Array) return entry.uint8Array;

    const arrayBuffer = await entry.blob.arrayBuffer();
    entry.uint8Array = new Uint8Array(arrayBuffer);
    return entry.uint8Array;
  }

  /**
   * Check if asset is hydrated in the pool.
   */
  public hasAsset(assetId: AssetId): boolean {
    return this.pool.has(assetId);
  }

  /**
   * Revoke and free memory for a specific asset.
   */
  public revokeAsset(assetId: AssetId): void {
    const entry = this.pool.get(assetId);
    if (entry) {
      URL.revokeObjectURL(entry.objectUrl);
      this.pool.delete(assetId);
    }
  }

  /**
   * Revoke all object URLs and clear memory pool (e.g. when opening a new document).
   */
  public revokeAll(): void {
    for (const entry of this.pool.values()) {
      URL.revokeObjectURL(entry.objectUrl);
    }
    this.pool.clear();
  }

  /**
   * Generate a unique asset ID.
   */
  public generateAssetId(prefix = 'asset'): AssetId {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }
}

export const mediaRegistry = new MediaRegistryManager();
