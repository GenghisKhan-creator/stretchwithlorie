import { pool } from '../config/db.js';
import { broadcast } from '../websocket.js';
import { formatRegistration } from '../controllers/bookingsController.js';
import { resolveSessionSchedule } from '../utils/scheduleTime.js';
import {
  ensureEmailSchema,
  sendClassReminderEmail,
  sendMissedClassCareEmail
} from './emailService.js';

let schedulerInterval = null;
let isRunningCycle = false;

/**
 * Backfills `scheduled_start_at` and `scheduled_end_at` for recent registrations
 * that were created before the schedule columns existed.
 */
async function backfillRecentSchedules() {
  const { rows } = await pool.query(`
    SELECT id, class_date, class_time, created_at
    FROM registrations
    WHERE scheduled_start_at IS NULL
      AND created_at >= NOW() - INTERVAL '7 days'
    LIMIT 100
  `);

  for (const row of rows) {
    const { scheduledStartAt, scheduledEndAt } = resolveSessionSchedule({
      dateText: row.class_date || '',
      timeText: row.class_time || '',
      duration: '60 min',
      referenceDate: row.created_at ? new Date(row.created_at) : new Date()
    });

    await pool.query(
      `UPDATE registrations
       SET scheduled_start_at = $1, scheduled_end_at = $2
       WHERE id = $3`,
      [scheduledStartAt.toISOString(), scheduledEndAt.toISOString(), row.id]
    );
  }
}

/**
 * Executes a single automated check for:
 *  1) 4-Hour Pre-Class Reminders
 *  2) Missed-Class Care & Check-In Follow-ups (30 mins after class ends if not checked in)
 */
export async function runEmailAutomationCycle() {
  if (isRunningCycle) return;
  isRunningCycle = true;

  try {
    await ensureEmailSchema();
    await backfillRecentSchedules();

    // -------------------------------------------------------------------------
    // 1. 4-HOUR PRE-CLASS REMINDERS
    // Window: class starts between 15 mins and 4 hours 5 mins from now, not yet checked in,
    // and reminder hasn't been sent yet.
    // -------------------------------------------------------------------------
    const reminderCandidates = await pool.query(`
      SELECT *
      FROM registrations
      WHERE payment_status = 'Paid'
        AND checked_in = FALSE
        AND reminder_sent_at IS NULL
        AND scheduled_start_at IS NOT NULL
        AND scheduled_start_at > NOW() + INTERVAL '15 minutes'
        AND scheduled_start_at <= NOW() + INTERVAL '245 minutes'
      ORDER BY scheduled_start_at ASC
      LIMIT 25
    `);

    for (const row of reminderCandidates.rows) {
      const reg = formatRegistration(row);
      const res = await sendClassReminderEmail(reg);
      if (res.success) {
        const updated = await pool.query('SELECT * FROM registrations WHERE id = $1', [row.id]);
        if (updated.rows[0]) {
          broadcast('REGISTRATION_EMAIL_UPDATED', {
            registration: formatRegistration(updated.rows[0]),
            emailType: 'class_reminder_4h'
          });
        }
      }
    }

    // -------------------------------------------------------------------------
    // 2. MISSED-CLASS CARE & CHECK-IN EMAILS
    // Triggered 30 minutes after scheduled class end time (within last 24 hours)
    // when the client was NOT checked in (`checked_in = FALSE`).
    // -------------------------------------------------------------------------
    const missedCandidates = await pool.query(`
      SELECT *
      FROM registrations
      WHERE payment_status = 'Paid'
        AND checked_in = FALSE
        AND missed_email_sent_at IS NULL
        AND scheduled_end_at IS NOT NULL
        AND scheduled_end_at <= NOW() - INTERVAL '30 minutes'
        AND scheduled_end_at >= NOW() - INTERVAL '24 hours'
      ORDER BY scheduled_end_at ASC
      LIMIT 25
    `);

    for (const row of missedCandidates.rows) {
      const reg = formatRegistration(row);
      const res = await sendMissedClassCareEmail(reg);
      if (res.success) {
        const updated = await pool.query('SELECT * FROM registrations WHERE id = $1', [row.id]);
        if (updated.rows[0]) {
          broadcast('REGISTRATION_EMAIL_UPDATED', {
            registration: formatRegistration(updated.rows[0]),
            emailType: 'missed_class_checkin'
          });
        }
      }
    }
  } catch (err) {
    console.warn('[EmailScheduler] Cycle warning:', err.message);
  } finally {
    isRunningCycle = false;
  }
}

/**
 * Starts the 60-second background automation scheduler.
 */
export function startEmailScheduler() {
  if (schedulerInterval) return;
  console.log('⏰ [EmailScheduler] Active — checking 4h class reminders & missed-class care follow-ups every 60s');

  // Run initial check 8 seconds after boot
  setTimeout(() => {
    runEmailAutomationCycle();
  }, 8000);

  schedulerInterval = setInterval(() => {
    runEmailAutomationCycle();
  }, 60 * 1000);
}

export function stopEmailScheduler() {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
  }
}
