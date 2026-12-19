import { useSyncExternalStore } from "react";

import type { QuestProgress } from "./gamification";

/**
 * Demo persistence layer. Everything lives in this browser's localStorage under
 * one key. When a Flask + PostgreSQL backend is added, replace the bodies of the
 * actions below with API calls (see docs/BACKEND_INTEGRATION.md) — components
 * only use the hooks and actions exported here.
 */
const STORAGE_KEY = "campuscyber:v1";
const GUEST = "guest";
const MAX_ACTIVITY = 30;

export type ModuleId = "internship" | "scholarship" | "qr" | "notice" | "quest";

export interface Activity {
  id: string;
  module: ModuleId;
  title: string;
  outcome: string;
  suspicious: boolean;
  at: number;
}

export interface Progress {
  checks: number;
  suspicious: number;
  activity: Activity[];
  quest: QuestProgress;
}

export interface Account {
  name: string;
  email: string;
  /** SHA-256 of the demo password. Demo only: real auth belongs on the server. */
  passwordHash: string;
  createdAt: number;
}

interface AppState {
  session: string | null;
  accounts: Record<string, Account>;
  progress: Record<string, Progress>;
}

export const EMPTY_PROGRESS: Progress = { checks: 0, suspicious: 0, activity: [], quest: {} };
const EMPTY_STATE: AppState = { session: null, accounts: {}, progress: {} };

let state: AppState = EMPTY_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function read(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      session: typeof parsed.session === "string" ? parsed.session : null,
      accounts: parsed.accounts ?? {},
      progress: parsed.progress ?? {},
    };
  } catch {
    return EMPTY_STATE;
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  state = read();
  loaded = true;
}

function commit(next: AppState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: keep working in memory for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  ensureLoaded();
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    state = read();
    listeners.forEach((notify) => notify());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => EMPTY_STATE;

function progressKey(current: AppState): string {
  return current.session ?? GUEST;
}

function updateProgress(update: (progress: Progress) => Progress) {
  ensureLoaded();
  const key = progressKey(state);
  const current = state.progress[key] ?? EMPTY_PROGRESS;
  commit({ ...state, progress: { ...state.progress, [key]: update(current) } });
}

async function hashPassword(email: string, password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`campuscyber-demo:${email}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export type AuthResult = { ok: true } | { ok: false; error: string };

export async function registerAccount(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  ensureLoaded();
  const email = input.email.trim().toLowerCase();
  if (state.accounts[email]) {
    return { ok: false, error: "A demo account with this email already exists in this browser. Try logging in." };
  }
  const account: Account = {
    name: input.name.trim(),
    email,
    passwordHash: await hashPassword(email, input.password),
    createdAt: Date.now(),
  };
  // Carry over anything the student did as a guest before signing up.
  const guest = state.progress[GUEST];
  const progress = { ...state.progress };
  if (guest) {
    progress[email] = guest;
    delete progress[GUEST];
  }
  commit({ session: email, accounts: { ...state.accounts, [email]: account }, progress });
  return { ok: true };
}

export async function login(input: { email: string; password: string }): Promise<AuthResult> {
  ensureLoaded();
  const email = input.email.trim().toLowerCase();
  const account = state.accounts[email];
  const invalid = { ok: false as const, error: "Email or password is incorrect. Demo accounts exist only in the browser where they were created." };
  if (!account) return invalid;
  const hash = await hashPassword(email, input.password);
  if (hash !== account.passwordHash) return invalid;
  commit({ ...state, session: email });
  return { ok: true };
}

export function logout() {
  ensureLoaded();
  commit({ ...state, session: null });
}

export function recordCheck(entry: { module: Exclude<ModuleId, "quest">; title: string; outcome: string; suspicious: boolean }) {
  updateProgress((progress) => ({
    ...progress,
    checks: progress.checks + 1,
    suspicious: progress.suspicious + (entry.suspicious ? 1 : 0),
    activity: [{ ...entry, id: crypto.randomUUID(), at: Date.now() }, ...progress.activity].slice(0, MAX_ACTIVITY),
  }));
}

export function recordQuestResult(entry: { challengeId: string; title: string; score: number; total: number }) {
  updateProgress((progress) => {
    const previous = progress.quest[entry.challengeId];
    return {
      ...progress,
      quest: {
        ...progress.quest,
        [entry.challengeId]: {
          best: Math.max(previous?.best ?? 0, entry.score),
          total: entry.total,
          attempts: (previous?.attempts ?? 0) + 1,
          lastScore: entry.score,
          completedAt: Date.now(),
        },
      },
      activity: [
        {
          id: crypto.randomUUID(),
          module: "quest" as const,
          title: entry.title,
          outcome: `Scored ${entry.score}/${entry.total}`,
          suspicious: false,
          at: Date.now(),
        },
        ...progress.activity,
      ].slice(0, MAX_ACTIVITY),
    };
  });
}

export function resetProgress() {
  updateProgress(() => EMPTY_PROGRESS);
}

/** Current demo student, or null when browsing as a guest. */
export function useCurrentUser(): Account | null {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return current.session ? (current.accounts[current.session] ?? null) : null;
}

/** Progress of the signed-in student, or of the guest on this device. */
export function useProgress(): Progress {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return current.progress[progressKey(current)] ?? EMPTY_PROGRESS;
}

/** False during server render and the first client paint, true once local data is read. */
export function useStoreReady(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => loaded,
    () => false,
  );
}
