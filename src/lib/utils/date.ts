/** The platform runs on Oman time, wherever the server happens to be. */
export const APP_TIME_ZONE = "Asia/Muscat";

const isoDateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// Latin digits, to match the times and counts shown beside the date.
const longDateFormat = new Intl.DateTimeFormat("ar-OM-u-nu-latn", {
  timeZone: APP_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** Today's date in Oman as `YYYY-MM-DD`. */
export const todayInOman = (now: Date = new Date()): string => isoDateFormat.format(now);

/** A date in Oman, written out in Arabic: "الأحد، 29 نوفمبر". */
export const formatLongDate = (now: Date = new Date()): string => longDateFormat.format(now);

/** Postgres returns `time` as `HH:MM:SS`; the interface shows `HH:MM`. */
export const formatTime = (time: string): string => time.slice(0, 5);
