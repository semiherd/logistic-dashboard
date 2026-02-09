// simple in-memory cache for small scale
export class SimpleCache {
  private store = new Map<string, { value: string; ttl?: number }>();

  get(key: string) {
    const e = this.store.get(key);
    if (!e) return null;
    if (e.ttl && Date.now() > e.ttl) {
      this.store.delete(key);
      return null;
    }
    return e.value;
  }

  set(key: string, value: string, ttlMs?: number) {
    const ttl = ttlMs ? Date.now() + ttlMs : undefined;
    this.store.set(key, { value, ttl });
  }

  del(key: string) {
    this.store.delete(key);
  }
}
