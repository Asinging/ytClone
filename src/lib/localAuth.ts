export interface LocalUserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'user';
  createdAt: string;
  avatarUrl: string | null;
  channelId: string | null;
  subscribedChannels: string[];
}

const USERS_KEY = 'users';
const CURRENT_USER_KEY = 'currentUser';

function notifyAuthChanged() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event('yt-auth-changed'));
}

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function getUsers(): LocalUserRecord[] {
  if (typeof window === 'undefined') return [];
  return safeParse<LocalUserRecord[]>(localStorage.getItem(USERS_KEY), []);
}

export function setUsers(users: LocalUserRecord[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  notifyAuthChanged();
}

export function saveLocalUser(user: LocalUserRecord): void {
  const users = getUsers();
  users.push(user);
  setUsers(users);
}

export function findLocalUser(email: string, password: string): LocalUserRecord | null {
  const users = getUsers();
  return users.find((u) => u.email === email && u.password === password) ?? null;
}

export function findLocalUserByEmail(email: string): LocalUserRecord | null {
  const users = getUsers();
  return users.find((u) => u.email === email) ?? null;
}

export function updateLocalUser(id: string, updates: Partial<LocalUserRecord>): void {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return;
  users[idx] = { ...users[idx]!, ...updates };
  setUsers(users);

  const currentUser = getCurrentUser();
  if (currentUser?.id === id) {
    setCurrentUser({ ...currentUser, ...updates });
  }
}

export function getCurrentUser(): LocalUserRecord | null {
  if (typeof window === 'undefined') return null;
  return safeParse<LocalUserRecord | null>(localStorage.getItem(CURRENT_USER_KEY), null);
}

export function setCurrentUser(user: LocalUserRecord | null): void {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
  notifyAuthChanged();
}

export function clearCurrentUser(): void {
  setCurrentUser(null);
}

export function syncUserRecord(record: LocalUserRecord): void {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === record.id);
  if (idx === -1) {
    users.push(record);
  } else {
    users[idx] = record;
  }
  setUsers(users);
  setCurrentUser(record);
}
