/**
 * Smart Sanctuary Schedule Parser (Accra / Ghana Time — UTC+0 year-round)
 *
 * Resolves exact UTC/Accra start and end timestamps (`scheduledStartAt`, `scheduledEndAt`)
 * for a yoga registration from any combination of:
 *   - Explicit ISO or calendar dates: "2026-12-05", "Saturday, 5 Dec 2026", "21 Nov 2026"
 *   - Recurring weekly day names: "Wednesdays", "Saturdays", "Sundays", "Friday Date Night"
 *   - Monthly recurring rules: "Last Sunday of Every Month"
 *   - Time strings & windows: "7:00 AM", "8:30 AM", "10:30 AM - 11:30 AM", "Morning (7:00 AM - 10:00 AM)"
 */

const DAY_NAME_TO_INDEX = {
  sunday: 0,
  sundays: 0,
  sun: 0,
  monday: 1,
  mondays: 1,
  mon: 1,
  tuesday: 2,
  tuesdays: 2,
  tue: 2,
  tues: 2,
  wednesday: 3,
  wednesdays: 3,
  wed: 3,
  thursday: 4,
  thursdays: 4,
  thu: 4,
  thur: 4,
  thurs: 4,
  friday: 5,
  fridays: 5,
  fri: 5,
  saturday: 6,
  saturdays: 6,
  sat: 6
};

const MONTH_NAME_TO_INDEX = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11
};

/**
 * Extracts `{ hours, minutes }` (24-hour clock) from a time string.
 * Examples:
 *   "7:00 AM" -> { hours: 7, minutes: 0 }
 *   "6:00 PM" -> { hours: 18, minutes: 0 }
 *   "10:30 AM - 11:30 AM" -> { hours: 10, minutes: 30 }
 *   "Morning (7:00 AM - 10:00 AM)" -> { hours: 7, minutes: 0 }
 *   "Wed 7am • Sat 8:30am" -> { hours: 7, minutes: 0 }
 */
export function parseStartTimeOfDay(timeInput = '') {
  const raw = String(timeInput || '').trim();
  if (!raw) return { hours: 9, minutes: 0 };

  // Match first occurrence of HH:MM AM/PM or H AM/PM
  const ampmMatch = raw.match(/\b(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\b/i);
  if (ampmMatch) {
    let hours = parseInt(ampmMatch[1], 10);
    const minutes = ampmMatch[2] ? parseInt(ampmMatch[2], 10) : 0;
    const meridiem = ampmMatch[3].toUpperCase();
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
    return { hours, minutes };
  }

  // Match 24-hour HH:MM
  const twentyFourMatch = raw.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (twentyFourMatch) {
    return {
      hours: parseInt(twentyFourMatch[1], 10),
      minutes: parseInt(twentyFourMatch[2], 10)
    };
  }

  // Fallback by descriptive time-of-day keywords
  const lower = raw.toLowerCase();
  if (lower.includes('morning')) return { hours: 8, minutes: 0 };
  if (lower.includes('midday') || lower.includes('noon')) return { hours: 12, minutes: 0 };
  if (lower.includes('afternoon')) return { hours: 14, minutes: 0 };
  if (lower.includes('sunset') || lower.includes('evening')) return { hours: 17, minutes: 30 };

  return { hours: 9, minutes: 0 };
}

/**
 * Parses duration string (e.g. "60 min", "90 mins") into minutes.
 */
export function parseDurationMinutes(durationStr = '60 min') {
  const m = String(durationStr || '').match(/(\d+)\s*(min|hr|hour)/i);
  if (!m) return 60;
  const val = parseInt(m[1], 10);
  if (m[2].toLowerCase().startsWith('h')) return val * 60;
  return val > 0 ? val : 60;
}

/**
 * Computes the last Sunday of a given UTC year & month (0-indexed), set to `{ hours, minutes }`.
 */
function getLastSundayOfMonthUTC(year, monthIndex, hours, minutes) {
  // Day 0 of next month = last day of monthIndex
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0, hours, minutes, 0, 0));
  const dayOfWeek = lastDay.getUTCDay(); // 0 = Sunday
  lastDay.setUTCDate(lastDay.getUTCDate() - dayOfWeek);
  return lastDay;
}

/**
 * Resolves `{ scheduledStartAt, scheduledEndAt }` as JavaScript Date objects (UTC / Accra GMT).
 *
 * @param {Object} params
 * @param {string} [params.preferredDate] - Optional explicit date chosen by client (e.g. "2026-12-05")
 * @param {string} [params.dateText] - Class/slot date label (e.g. "Wednesdays", "Saturday, 5 Dec 2026")
 * @param {string} [params.timeText] - Class/slot time label (e.g. "7:00 AM", "10:30 AM - 11:30 AM")
 * @param {string} [params.duration] - Duration text (default "60 min")
 * @param {Date}   [params.referenceDate] - Reference "now" timestamp (defaults to new Date())
 */
export function resolveSessionSchedule({
  preferredDate = '',
  dateText = '',
  timeText = '',
  duration = '60 min',
  referenceDate = new Date()
} = {}) {
  const ref = referenceDate instanceof Date && !Number.isNaN(referenceDate.getTime())
    ? referenceDate
    : new Date();

  const { hours, minutes } = parseStartTimeOfDay(timeText || dateText);
  const durationMins = parseDurationMinutes(duration);

  const combinedDateSource = String(preferredDate || dateText || '').trim();
  let startDate = null;

  // 1. Check strict YYYY-MM-DD format (e.g. from HTML <input type="date">)
  const isoMatch = combinedDateSource.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    startDate = new Date(Date.UTC(year, month, day, hours, minutes, 0, 0));
  }

  // 2. Check human-readable date like "Saturday, 21 Nov 2026" or "5 Dec 2026" or "Nov 21, 2026"
  if (!startDate) {
    const dmyMatch = combinedDateSource.match(/\b(\d{1,2})\s+([A-Za-z]{3,9})(?:\s+(\d{4}))?\b/);
    if (dmyMatch && MONTH_NAME_TO_INDEX[dmyMatch[2].toLowerCase()] !== undefined) {
      const day = parseInt(dmyMatch[1], 10);
      const month = MONTH_NAME_TO_INDEX[dmyMatch[2].toLowerCase()];
      const year = dmyMatch[3] ? parseInt(dmyMatch[3], 10) : ref.getUTCFullYear();
      startDate = new Date(Date.UTC(year, month, day, hours, minutes, 0, 0));
    }
  }

  if (!startDate) {
    const mdyMatch = combinedDateSource.match(/\b([A-Za-z]{3,9})\s+(\d{1,2})(?:,?\s+(\d{4}))?\b/);
    if (mdyMatch && MONTH_NAME_TO_INDEX[mdyMatch[1].toLowerCase()] !== undefined) {
      const month = MONTH_NAME_TO_INDEX[mdyMatch[1].toLowerCase()];
      const day = parseInt(mdyMatch[2], 10);
      const year = mdyMatch[3] ? parseInt(mdyMatch[3], 10) : ref.getUTCFullYear();
      startDate = new Date(Date.UTC(year, month, day, hours, minutes, 0, 0));
    }
  }

  // 3. Check "Last Sunday of Every Month"
  if (!startDate && /last\s+sunday/i.test(combinedDateSource)) {
    let candidate = getLastSundayOfMonthUTC(ref.getUTCFullYear(), ref.getUTCMonth(), hours, minutes);
    if (candidate.getTime() <= ref.getTime()) {
      const nextMonthYear = ref.getUTCMonth() === 11 ? ref.getUTCFullYear() + 1 : ref.getUTCFullYear();
      const nextMonth = (ref.getUTCMonth() + 1) % 12;
      candidate = getLastSundayOfMonthUTC(nextMonthYear, nextMonth, hours, minutes);
    }
    startDate = candidate;
  }

  // 4. Check recurring weekday names (e.g. "Wednesdays", "Saturday Sunset", "Friday Date Night")
  if (!startDate) {
    const tokens = combinedDateSource.toLowerCase().split(/[^a-z]+/).filter(Boolean);
    const matchedDays = [];
    for (const tok of tokens) {
      if (DAY_NAME_TO_INDEX[tok] !== undefined) {
        matchedDays.push(DAY_NAME_TO_INDEX[tok]);
      }
    }

    if (matchedDays.length > 0) {
      // Pick the soonest upcoming occurrence among matched weekdays
      let bestCandidate = null;
      for (const targetDow of matchedDays) {
        const candidate = new Date(Date.UTC(
          ref.getUTCFullYear(),
          ref.getUTCMonth(),
          ref.getUTCDate(),
          hours,
          minutes,
          0,
          0
        ));
        let deltaDays = (targetDow - ref.getUTCDay() + 7) % 7;
        candidate.setUTCDate(candidate.getUTCDate() + deltaDays);

        // If today is that weekday, but the session start time has already passed, roll to next week
        if (candidate.getTime() <= ref.getTime()) {
          candidate.setUTCDate(candidate.getUTCDate() + 7);
        }

        if (!bestCandidate || candidate.getTime() < bestCandidate.getTime()) {
          bestCandidate = candidate;
        }
      }
      startDate = bestCandidate;
    }
  }

  // 5. Check "Weekday" / "Weekend" keywords
  if (!startDate) {
    const lower = combinedDateSource.toLowerCase();
    if (lower.includes('weekend')) {
      // Next Saturday
      const candidate = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate(), hours, minutes, 0, 0));
      let delta = (6 - ref.getUTCDay() + 7) % 7;
      candidate.setUTCDate(candidate.getUTCDate() + delta);
      if (candidate.getTime() <= ref.getTime()) candidate.setUTCDate(candidate.getUTCDate() + 7);
      startDate = candidate;
    } else if (lower.includes('weekday') || lower.includes('daily') || lower.includes('flexible') || lower.includes('appointment')) {
      // Next upcoming business/studio day at requested hour (tomorrow if today's slot passed)
      const candidate = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate(), hours, minutes, 0, 0));
      if (candidate.getTime() <= ref.getTime()) {
        candidate.setUTCDate(candidate.getUTCDate() + 1);
      }
      if (lower.includes('weekday')) {
        while (candidate.getUTCDay() === 0 || candidate.getUTCDay() === 6) {
          candidate.setUTCDate(candidate.getUTCDate() + 1);
        }
      }
      startDate = candidate;
    }
  }

  // Fallback: 24 hours from reference if completely unparseable
  if (!startDate || Number.isNaN(startDate.getTime())) {
    startDate = new Date(ref.getTime() + 24 * 60 * 60 * 1000);
  }

  const endDate = new Date(startDate.getTime() + durationMins * 60 * 1000);

  return {
    scheduledStartAt: startDate,
    scheduledEndAt: endDate
  };
}
