const STORAGE_KEY = 'altogether-now-sessions';

export function getSessions() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

export function saveSession(session) {
  const sessions = getSessions();

  sessions.unshift({
    ...session,
    id: crypto.randomUUID()
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

export function getTodaySessions() {
  const today = new Date().toDateString();

  return getSessions().filter(session =>
    new Date(session.ended_at).toDateString() === today
  );
}