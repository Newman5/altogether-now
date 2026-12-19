import { initLobby } from './lobby.js';
import { startTimer, formatTime } from './timer.js';
import { initializeAudio, playTone } from './audio.js';
import { saveSession, getTodaySessions } from './storage.js';
import { renderResources } from './resources.js';

const container = document.querySelector('#activities');
const selection = document.querySelector('#selection');
const duration = document.querySelector('#duration');

let selectedActivity = null;

async function init() {
  try {
    const response = await fetch('./data/activities.json');

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const activities = await response.json();
    activities.forEach(renderActivity);
  } catch (error) {
    container.textContent = 'Unable to load activities.';
    console.error(error);
  }
}

function renderActivity(activity) {
  const card = document.createElement('button');
  card.className = 'activity-card';

  card.innerHTML = `
    <span class="activity-icon">${activity.icon}</span>
    <strong>${activity.name}</strong>
    <span class="activity-duration">
      ${activity.default_minutes} minutes
    </span>
  `;

  card.addEventListener('click', () => {
    document.querySelectorAll('.activity-card')
      .forEach(c => c.classList.remove('selected'));

    card.classList.add('selected');
    selectedActivity = activity;
    renderResources(
  document.querySelector('#selection-resources'),
  activity
);

    document.querySelector('#activity-name').textContent =
      activity.name;

    duration.value = activity.default_minutes;
    selection.hidden = false;
  });

  container.appendChild(card);
}

const activeSession = document.querySelector('#active-session');
const countdown = document.querySelector('#countdown');

let cancelTimer;
let session = null;

document.querySelector('#start').addEventListener('click', () => {
  const minutes = Number(duration.value);

  if (!selectedActivity || !Number.isFinite(minutes)
      || minutes < 1 || minutes > 480 || session) return;

  initializeAudio().catch(console.warn);

  beginActivity(selectedActivity, minutes * 60);
});

function beginActivity(activity, seconds, companion = null) {
  if (session || seconds <= 0) return;

  document.querySelector('#session-companion').textContent =
  companion
    ? `Practicing with ${companion.name}${
        companion.simulated ? ' · Simulated' : ''
      }`
    : '';

  session = {
    activity_id: activity.id,
    activity_name: activity.name,
    planned_minutes: seconds / 60,
    started_at: new Date().toISOString(),
    companion
  };

  container.hidden = true;
  document.querySelector('#activity-heading').hidden = true;
  document.querySelector('#lobby').hidden = true;
  selection.hidden = true;
  activeSession.hidden = false;

  renderResources(
  document.querySelector('#active-resources'),
  activity
);

  document.querySelector('#session-name').textContent =
    activity.name;

  document.querySelector('#session-companion').textContent =
    companion
      ? `Practicing with ${companion.name} · Simulated`
      : 'Individual activity';

  cancelTimer = startTimer(
    seconds,
    remaining => {
      countdown.textContent = formatTime(remaining);
    },
    () => {
      playTone();
      finishActivity('completed');
    }
  );
}

document.querySelector('#finish').addEventListener('click', () => {
  finishActivity('ended_early');
});

function finishActivity(status) {
  if (!session) return;

  cancelTimer?.();

  session.ended_at = new Date().toISOString();
  session.status = status;

  session.actual_seconds = Math.round(
    (Date.parse(session.ended_at) -
     Date.parse(session.started_at)) / 1000
  );

  console.log('Session recorded:', session);
  saveSession(session);
  renderHistory();

  session = null;
  activeSession.hidden = true;
  container.hidden = false;
  document.querySelector('#lobby').hidden = false;
  document.querySelector('#activity-heading').hidden = false;
  selection.hidden = !selectedActivity;
}

function renderHistory() {
  const sessions = getTodaySessions();
  const history = document.querySelector('#session-history');

  history.replaceChildren();

  const total = sessions.reduce(
    (sum, s) => sum + s.actual_seconds, 0
  );

  document.querySelector('#daily-total').textContent =
    `${sessions.length} activities · ${formatTime(total)} total (min:sec)`;

  if (!sessions.length) {
    history.textContent = 'No activities recorded yet today.';
    return;
  }

  sessions.forEach(s => {
    const item = document.createElement('div');
    item.className = 'history-item';

    const name = document.createElement('strong');
    name.textContent = s.activity_name;

    const details = document.createElement('span');
    details.textContent = [
      formatTime(s.actual_seconds),
      new Date(s.ended_at).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit'
      }),
      s.status === 'completed' ? 'Completed' : 'Ended early'
    ].join(' · ');

    item.append(name, details);
    history.appendChild(item);
  });
}
const waitingSession =
  document.querySelector('#waiting-session');

let cancelGathering = null;

function joinActivity(lobbySession) {
  if (session || cancelGathering) return;

  const now = Date.now();
  const companion = lobbySession.participants?.[0] ?? null;

  if (lobbySession.endsAt <= now) return;

  initializeAudio().catch(console.warn);

  if (lobbySession.startsAt <= now) {
    // Join an activity already in progress.
    beginActivity(
      lobbySession.activity,
      Math.ceil((lobbySession.endsAt - now) / 1000),
      companion
    );
    return;
  }

  // Join an upcoming gathering.
  document.querySelector('#lobby').hidden = true;
  document.querySelector('#activity-heading').hidden = true;
  container.hidden = true;
  selection.hidden = true;
  waitingSession.hidden = false;

  renderResources(
  document.querySelector('#waiting-resources'),
  lobbySession.activity
);

  document.querySelector('#waiting-name').textContent =
    lobbySession.activity.name;

document.querySelector('#waiting-companion').textContent =
  companion
    ? `${companion.name} · ${companion.region}${
        companion.simulated ? ' · Simulated' : ''
      }`
    : 'Waiting for participants to arrive';

  cancelGathering = startTimer(
    Math.ceil((lobbySession.startsAt - now) / 1000),

    remaining => {
      document.querySelector('#waiting-countdown').textContent =
        formatTime(remaining);
    },

    () => {
      cancelGathering = null;
      waitingSession.hidden = true;

      const seconds = Math.ceil(
        (lobbySession.endsAt - Date.now()) / 1000
      );

      if (seconds <= 0) {
        returnToLobby();
        return;
      }

      playTone();

      beginActivity(
        lobbySession.activity,
        seconds,
        companion
      );
    }
  );
}

function returnToLobby() {
  cancelGathering?.();
  cancelGathering = null;

  waitingSession.hidden = true;
  document.querySelector('#lobby').hidden = false;
  document.querySelector('#activity-heading').hidden = false;
  container.hidden = false;
  selection.hidden = !selectedActivity;
}

document.querySelector('#leave-gathering')
  .addEventListener('click', returnToLobby);

init();
renderHistory();
initLobby(joinActivity).catch(console.error);