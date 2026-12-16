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

document.querySelector('#start').addEventListener('click', () => {
  console.log('Selected:', selectedActivity.name);
  console.log('Duration:', duration.value);
});

init();