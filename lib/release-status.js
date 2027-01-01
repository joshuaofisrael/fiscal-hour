import { scheduleNow } from "./dates.js";

const ET = "America/New_York";

function partsInTimeZone(ms, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(ms));
  const get = (type) => Number(parts.find((part) => part.type === type)?.value);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

/** Wall-clock America/New_York instant for YYYY-MM-DD and hour/minute. */
export function etInstant(dateText, hour = 23, minute = 59, second = 59) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateText || "").trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  let guess = Date.UTC(year, month - 1, day, hour + 5, minute, second);
  for (let i = 0; i < 4; i += 1) {
    const parts = partsInTimeZone(guess, ET);
    const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    const want = Date.UTC(year, month - 1, day, hour, minute, second);
    const delta = want - asUtc;
    if (delta === 0) return guess;
    guess += delta;
  }
  return guess;
}

export function parseReleaseClock(releaseTime) {
  const text = String(releaseTime || "")
    .replace(/\bET\b/gi, "")
    .trim();
  if (!text) return null;
  const match = /^(\d{1,2}):(\d{2})\s*(a\.?m\.?|p\.?m\.?)$/i.exec(text);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const meridiem = match[3].toLowerCase().replace(/\./g, "");
  if (meridiem.startsWith("p") && hour < 12) hour += 12;
  if (meridiem.startsWith("a") && hour === 12) hour = 0;
  return { hour, minute };
}

export function releaseInstant(row) {
  const clock = parseReleaseClock(row?.release_time);
  if (!clock) return etInstant(row?.release_date, 23, 59, 59);
  return etInstant(row?.release_date, clock.hour, clock.minute, 0);
}

export function isReleasePast(row, now) {
  const instant = releaseInstant(row);
  if (instant == null) return false;
  return instant <= scheduleNow(now);
}

/**
 * Recompute released/scheduled/tentative and the per-series "next" flag from the clock.
 * Source rows may still carry a static status; past dates become "released", and a
 * future "tentative" stays tentative. "next" is always derived.
 */
export function annotateReleaseRows(rows, now, seriesOrder = []) {
  const asOf = scheduleNow(now);
  const annotated = (rows || []).map((row) => {
    const past = isReleasePast(row, asOf);
    let status;
    if (past) status = "released";
    else if (row.status === "tentative" || /tentative/i.test(row.event || "")) status = "tentative";
    else status = "scheduled";
    const { next: _ignored, ...rest } = row;
    return { ...rest, status, next: false };
  });

  const order = seriesOrder.length
    ? seriesOrder
    : [...new Set(annotated.map((row) => row.series).filter(Boolean))];
  for (const series of order) {
    const next = annotated.find((row) => row.series === series && row.status !== "released");
    if (next) next.next = true;
  }
  return annotated;
}

export function asOfDateText(now) {
  const parts = partsInTimeZone(scheduleNow(now), ET);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}
