type Payload = unknown;

class EtagCache {
  private etagMap = new Map<string, string>();
  private payloadMap = new Map<string, Payload>();

  getEtag(key: string): string | null {
    return this.etagMap.get(key) ?? null;
  }

  setEtag(key: string, etag: string): void {
    this.etagMap.set(key, etag);
  }

  getPayload<T = Payload>(key: string): T | null {
    return (this.payloadMap.get(key) as T) ?? null;
  }

  setPayload(key: string, payload: Payload): void {
    this.payloadMap.set(key, payload);
  }

  invalidatePrefix(prefix: string): void {
    for (const key of Array.from(this.etagMap.keys())) {
      if (key.startsWith(prefix)) this.etagMap.delete(key);
    }
    for (const key of Array.from(this.payloadMap.keys())) {
      if (key.startsWith(prefix)) this.payloadMap.delete(key);
    }
  }
}

export const etagCache = new EtagCache();
