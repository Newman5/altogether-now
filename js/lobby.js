const CHECK_INTERVAL = 10_000;
const START_PROBABILITY = 0.10;

import { getScheduledSession } from './schedule.js';

let schedules = [];
let participants = [];
let activities = [];
let sessions = [];
let onJoinActivity;

export async function initLobby(onJoin) {
  onJoinActivity = onJoin;
  const responses = await Promise.all([
    fetch('./data/participants.json'),
    fetch('./data/activities.json'),
    fetch('./data/schedules.json')
  ]);

  if (responses.some(response => !response.ok)) {
    throw new Error('Unable to load lobby data');
  }

  [participants, activities, schedules] = await Promise.all(
    responses.map(response => response.json())
  );

  seedLobby();

  document.querySelector('#show-simulated')
    .addEventListener('change', renderLobby);

  setInterval(updateSimulation, CHECK_INTERVAL);
  setInterval(renderLobby, 1000);

  renderLobby();
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function createSession(participant, alreadyActive = false) {
  const activityId = randomItem(participant.activities);
  const activity = activities.find(a => a.id === activityId);

  if (!activity) return;

  const now = Date.now();
  const gatheringMinutes = 1 + Math.floor(Math.random() * 3);
  const durationMs = activity.default_minutes * 60_000;

  const startsAt = alreadyActive
    ? now - Math.floor(Math.random() * durationMs)
    : now + gatheringMinutes * 60_000;

sessions.push({
  id: crypto.randomUUID(),
  source: 'simulation',
  participant,
  participants: [
    { ...participant, simulated: true }
  ],
  activity,
  simulated: true,
  startsAt,
  endsAt: startsAt + durationMs
});
}

function seedLobby() {
  // Ensure something is happening when we first arrive.
  const shuffled = [...participants];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  if (shuffled[0]) createSession(shuffled[0]);
  if (shuffled[1]) createSession(shuffled[1], true);
}

function updateSimulation() {
  const now = Date.now();

  // Remove completed sessions.
  sessions = sessions.filter(s => s.endsAt > now);

  participants.forEach(participant => {
    const busy = sessions.some(
      s => s.participant.id === participant.id
    );

    if (!busy && Math.random() < START_PROBABILITY) {
      createSession(participant);
    }
  });

  renderLobby();
}

function formatRemaining(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

function renderLobby() {
  const now = Date.now();

  const showSimulated =
    document.querySelector('#show-simulated').checked;

  const visible = sessions.filter(s =>
    s.endsAt > now && (showSimulated || !s.simulated)
  );

  const gathering = visible
    .filter(s => s.startsAt > now)
    .sort((a, b) => a.startsAt - b.startsAt);

  const active = visible
    .filter(s => s.startsAt <= now)
    .sort((a, b) => a.endsAt - b.endsAt);

  renderList('gathering-list', gathering, true);
  renderList('active-list', active, false);
  renderScheduledSessions(now);
}

function renderList(elementId, items, gathering) {
  const container = document.getElementById(elementId);
  container.replaceChildren();

  if (!items.length) {
    const message = document.createElement('p');
    message.className = 'lobby-empty';
    message.textContent = gathering
      ? 'No upcoming gatherings right now.'
      : 'No activities in progress right now.';

    container.appendChild(message);
    return;
  }

  items.forEach(session => {
    const card = document.createElement('div');
    card.className = 'lobby-card';

    const title = document.createElement('strong');
    title.textContent =
      `${session.activity.icon} ${session.activity.name}`;

    const participant = document.createElement('span');
    participant.className = 'participant';
    participant.textContent =
      `${session.participant.name} · ${session.participant.region}`;

    const label = document.createElement('span');
    label.className = 'simulated-label';
    label.textContent = 'Simulated participant';

    const remaining = document.createElement('span');
    remaining.className = 'remaining';

    const target = gathering
      ? session.startsAt
      : session.endsAt;

    const time = formatRemaining(target - Date.now());

    remaining.textContent = gathering
      ? `Begins in ${time}`
      : `${time} remaining`;

      const joinButton = document.createElement('button');

      joinButton.className = 'join-button';
      joinButton.textContent = gathering
          ? 'Join gathering'
          : 'Join in';

      joinButton.addEventListener('click', () => {
          onJoinActivity?.(session);
      });

      card.append(title, participant, label, remaining, joinButton);
      container.appendChild(card);
  });
}
function renderScheduledSessions(now) {
  const container =
    document.querySelector('#scheduled-list');

  container.replaceChildren();

  schedules.forEach(schedule => {
    const session = getScheduledSession(
      schedule, activities, now
    );

    if (!session) return;

    const gathering = now >= session.gatheringAt
      && now < session.startsAt;

    const active = now >= session.startsAt
      && now < session.endsAt;

    const card = document.createElement('div');
    card.className = 'lobby-card';

    const title = document.createElement('strong');
    title.textContent =
      `${session.activity.icon} ${session.name}`;

    const details = document.createElement('span');
    details.className = 'participant';
    details.textContent =
      `Daily · ${schedule.start_time} · ${schedule.timezone}`;

    const remaining = document.createElement('span');
    remaining.className = 'remaining';

    remaining.textContent = active
      ? `In progress · ${formatRemaining(session.endsAt - now)} left`
      : `Begins in ${formatRemaining(session.startsAt - now)}`;

    const button = document.createElement('button');
    button.className = 'join-button';
    button.disabled = !gathering && !active;

    button.textContent = active
      ? 'Join in'
      : gathering
        ? 'Join gathering'
        : 'Gathering opens 10 minutes before';

    if (!gathering && !active) {
      button.textContent =
        `Gathering opens ${schedule.gathering_minutes} minutes before`;
    }

    button.addEventListener('click', () => {
      onJoinActivity?.(session);
    });

    card.append(title, details, remaining, button);
    container.appendChild(card);
  });
}