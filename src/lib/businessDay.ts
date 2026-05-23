/**
 * Business Day helpers
 *
 * A "business day" is the period between the vendor's opening time on day D
 * and the closing time, which may be on day D+1 if the canteen closes past midnight.
 *
 * Example: opens 17:00, closes 04:00
 *   Business day "23 May" = 23 May 17:00 IST → 24 May 04:00 IST
 *
 * All public functions work in IST (UTC+5:30) and return UTC Date objects.
 */

export const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // UTC+5:30

export const DEFAULT_OPENING = '17:00';
export const DEFAULT_CLOSING = '04:00';

/** Parse "HH:MM" → total minutes from midnight */
function toMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
}

/** Does the closing time fall on the next calendar day? */
export function crossesMidnight(openingTime: string, closingTime: string): boolean {
    return toMinutes(closingTime) < toMinutes(openingTime);
}

/**
 * Returns the start (UTC) of the business day whose DATE (in IST) is `businessDate`.
 * The time component of `businessDate` is ignored — only Y/M/D (IST) matters.
 */
export function getBusinessDayBounds(
    businessDate: Date,
    openingTime: string,
    closingTime: string,
): { start: Date; end: Date } {
    const [openH, openM] = openingTime.split(':').map(Number);
    const [closeH, closeM] = closingTime.split(':').map(Number);

    // Work in IST calendar
    const ist = new Date(businessDate.getTime() + IST_OFFSET_MS);
    const y = ist.getUTCFullYear();
    const mo = ist.getUTCMonth();
    const d = ist.getUTCDate();

    // Start: opening time on the business date (in IST)
    const startUTC = new Date(Date.UTC(y, mo, d, openH, openM, 0, 0) - IST_OFFSET_MS);

    // End: closing time — next calendar day if crosses midnight
    const endD = crossesMidnight(openingTime, closingTime) ? d + 1 : d;
    const endUTC = new Date(Date.UTC(y, mo, endD, closeH, closeM, 59, 999) - IST_OFFSET_MS);

    return { start: startUTC, end: endUTC };
}

/**
 * Returns the IST calendar date (as a Date, time zeroed in IST)
 * for the CURRENT active business day.
 *
 * Logic:
 *  - If closes past midnight and current IST time < closingTime
 *    → we are still in YESTERDAY's business day.
 *  - Otherwise → we are in TODAY's business day (or between sessions).
 */
export function getCurrentBusinessDayDate(
    openingTime: string,
    closingTime: string,
): Date {
    const nowUTC = Date.now();
    const nowIST = new Date(nowUTC + IST_OFFSET_MS);

    const nowMinutes = nowIST.getUTCHours() * 60 + nowIST.getUTCMinutes();
    const closeMinutes = toMinutes(closingTime);
    const openMinutes = toMinutes(openingTime);

    const spansNextDay = crossesMidnight(openingTime, closingTime);

    // If we span midnight and current IST time is before closing, we're in yesterday's session
    if (spansNextDay && nowMinutes < closeMinutes) {
        const yesterday = new Date(nowIST);
        yesterday.setUTCDate(yesterday.getUTCDate() - 1);
        return yesterday;
    }

    // If we're after closing and before opening (dead window), return current day anyway
    // — analytics will just show an empty/partial session which is correct
    void openMinutes; // intentionally unused — no special handling needed
    return nowIST;
}

/**
 * Returns the start and end UTC Dates for the CURRENT business day window.
 * Pass these directly into Firestore queries or filter logic.
 */
export function getCurrentBusinessDayBounds(
    openingTime: string = DEFAULT_OPENING,
    closingTime: string = DEFAULT_CLOSING,
): { start: Date; end: Date } {
    const businessDate = getCurrentBusinessDayDate(openingTime, closingTime);
    return getBusinessDayBounds(businessDate, openingTime, closingTime);
}

/**
 * Human-readable label for a business day, e.g. "23 May 5:00 PM → 24 May 4:00 AM"
 */
export function businessDayLabel(
    businessDate: Date,
    openingTime: string,
    closingTime: string,
): string {
    const { start, end } = getBusinessDayBounds(businessDate, openingTime, closingTime);
    const fmt = (d: Date) =>
        d.toLocaleString('en-IN', {
            day: 'numeric', month: 'short',
            hour: '2-digit', minute: '2-digit',
            hour12: true, timeZone: 'Asia/Kolkata',
        });
    return `${fmt(start)} → ${fmt(end)}`;
}

/**
 * Short label for the business day date itself, e.g. "23 May 2026"
 */
export function businessDayShortLabel(businessDate: Date): string {
    const ist = new Date(businessDate.getTime() + IST_OFFSET_MS);
    return ist.toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
    });
}
