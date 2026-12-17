const STORAGE_KEY = 'winnr_pwa_state_v1';

const DEFAULT_STATE = {
  habits: [],
  checkIns: [],
  journalEntries: [],
  sosLogs: [],
  settings: {
    theme: 'dark',
    notificationsEnabled: false,
    onboardingComplete: false,
  },
  meta: {
    lastRoute: '/home',
    updatedAt: null,
  },
};

function clone(value) {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

function deepMerge(target, source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return target;
  }
  const output = { ...target };
  for (const key of Object.keys(source)) {
    const srcVal = source[key];
    const tgtVal = output[key];
    if (
      srcVal &&
      typeof srcVal === 'object' &&
      !Array.isArray(srcVal) &&
      tgtVal &&
      typeof tgtVal === 'object' &&
      !Array.isArray(tgtVal)
    ) {
      output[key] = deepMerge(tgtVal, srcVal);
    } else {
      output[key] = srcVal;
    }
  }
  return output;
}

function readPath(obj, path) {
  if (!path) return obj;
  return path.split('.').reduce((acc, segment) => {
    if (acc === null || acc === undefined) return undefined;
    return acc[segment];
  }, obj);
}

function writePath(obj, path, value) {
  const segments = path.split('.');
  const next = clone(obj);
  let cursor = next;
  for (let i = 0; i < segments.length - 1; i++) {
    const seg = segments[i];
    if (typeof cursor[seg] !== 'object' || cursor[seg] === null) {
      cursor[seg] = {};
    }
    cursor = cursor[seg];
  }
  cursor[segments[segments.length - 1]] = value;
  return next;
}

class Store {
  constructor(storageKey = STORAGE_KEY, initialState = DEFAULT_STATE) {
    this.storageKey = storageKey;
    this.initialState = clone(initialState);
    this.listeners = new Set();
    this.state = this._load();

    // Sync state if another tab updates localStorage
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event) => {
        if (event.key === this.storageKey) {
          const prev = this.state;
          this.state = this._load();
          this._notify(prev);
        }
      });
    }
  }

  _load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return clone(this.initialState);
      const parsed = JSON.parse(raw);
      return deepMerge(clone(this.initialState), parsed);
    } catch (err) {
      console.warn('[store] Failed to read localStorage, using defaults:', err);
      return clone(this.initialState);
    }
  }

  _persist() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch (err) {
      console.warn('[store] Failed to persist state to localStorage:', err);
    }
  }

  _notify(prevState, changedKey = null) {
    const snapshot = clone(this.state);
    for (const entry of this.listeners) {
      if (entry.key) {
        const prevVal = readPath(prevState, entry.key);
        const nextVal = readPath(snapshot, entry.key);
        if (JSON.stringify(prevVal) !== JSON.stringify(nextVal)) {
          entry.listener(nextVal, prevVal, snapshot);
        }
      } else {
        entry.listener(snapshot, prevState, changedKey);
      }
    }
  }

  /**
   * Read full state or a nested value via dot-notation (e.g., 'settings.theme').
   */
  get(key) {
    const value = key ? readPath(this.state, key) : this.state;
    return value === undefined ? undefined : clone(value);
  }

  /**
   * Update state by key/dot-path: store.set('settings.theme', 'dark')
   * or merge a partial object: store.set({ habits: [...] })
   */
  set(keyOrPartial, value) {
    const prevState = this.state;
    let changedKey = null;

    if (typeof keyOrPartial === 'string') {
      changedKey = keyOrPartial;
      this.state = writePath(this.state, keyOrPartial, clone(value));
    } else if (keyOrPartial && typeof keyOrPartial === 'object' && !Array.isArray(keyOrPartial)) {
      this.state = deepMerge(this.state, clone(keyOrPartial));
    } else {
      throw new TypeError('[store.set] First argument must be a string path or plain object.');
    }

    this.state.meta = {
      ...this.state.meta,
      updatedAt: new Date().toISOString(),
    };

    this._persist();
    this._notify(prevState, changedKey);
    return this.get();
  }

  /**
   * Subscribe to all state changes: store.subscribe((state, prevState) => {})
   * Or subscribe to a specific key: store.subscribe('habits', (next, prev) => {})
   * Returns an unsubscribe function.
   */
  subscribe(keyOrListener, maybeListener) {
    const entry =
      typeof keyOrListener === 'string'
        ? { key: keyOrListener, listener: maybeListener }
        : { key: null, listener: keyOrListener };

    if (typeof entry.listener !== 'function') {
      throw new TypeError('[store.subscribe] Listener must be a function.');
    }

    this.listeners.add(entry);
    return () => {
      this.listeners.delete(entry);
    };
  }

  /**
   * Reset all persisted state back to defaults.
   */
  reset() {
    const prevState = this.state;
    this.state = clone(this.initialState);
    this._persist();
    this._notify(prevState, '*');
  }
}

export const store = new Store();
export { Store, DEFAULT_STATE };
