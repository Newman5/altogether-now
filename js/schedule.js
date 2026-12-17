function zonedParts(timestamp, timezone) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  });

  return Object.fromEntries(
    formatter.formatToParts(new Date(timestamp))
      .filter(p => p.type !== 'literal')
      .map(p => [p.type, Number(p.value)])
  );
}

function localTimeToTimestamp(date, time, timezone) {
  const [hour, minute] = time.split(':').map(Number);

  const target = Date.UTC(
    date.year, date.month - 1, date.day,
    hour, minute, 0
  );

  let timestamp = target;

  // Resolve the timezone offset, including daylight saving.
  for (let i = 0; i < 3; i++) {
    const p = zonedParts(timestamp, timezone);

    const observed = Date.UTC(
      p.year, p.month - 1, p.day,
      p.hour, p.minute, p.second
    );

    timestamp += target - observed;
  }

  return timestamp;
}

export function getScheduledSession(
  schedule, activities, now = Date.now()
) {
  const activity = activities.find(
    a => a.id === schedule.activity_id
  );

  if (!activity) return null;

  let date = zonedParts(now, schedule.timezone);

  let startsAt = localTimeToTimestamp(
    date, schedule.start_time, schedule.timezone
  );

  const durationMs = schedule.duration_minutes * 60_000;

  // Once today's practice ends, show tomorrow's.
  if (now >= startsAt + durationMs) {
    const tomorrow = new Date(Date.UTC(
      date.year, date.month - 1, date.day + 1
    ));

    date = {
      year: tomorrow.getUTCFullYear(),
      month: tomorrow.getUTCMonth() + 1,
      day: tomorrow.getUTCDate()
    };

    startsAt = localTimeToTimestamp(
      date, schedule.start_time, schedule.timezone
    );
  }

  return {
    id: `${schedule.id}-${startsAt}`,
    name: schedule.name,
    source: 'scheduled',
    activity,
    participants: [],
    simulated: false,
    startsAt,
    gatheringAt:
      startsAt - schedule.gathering_minutes * 60_000,
    endsAt: startsAt + durationMs
  };
}