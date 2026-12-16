import { startTimer, formatTime } from './timer.js';
import { initializeAudio, playTone } from './audio.js';
import { saveSession, getTodaySessions } from './storage.js';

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

  session = {
    activity_id: selectedActivity.id,
    activity_name: selectedActivity.name,
    planned_minutes: minutes,
    started_at: new Date().toISOString()
  };

  container.hidden = true;
  document.querySelector('#activity-heading').hidden = true;
  selection.hidden = true;
  activeSession.hidden = false;

  document.querySelector('#session-name').textContent =
    selectedActivity.name;

  cancelTimer = startTimer(
    minutes * 60,
    remaining => {
      countdown.textContent = formatTime(remaining);
    },
    () => {
      playTone();
      finishActivity('completed');
    }
  );
});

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
  document.querySelector('#activity-heading').hidden = false;
  selection.hidden = false;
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

init();
renderHistory();