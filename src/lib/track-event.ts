export const TRACK_EVENTS = [
  "view_home",
  "view_tutors",
  "view_tutor",
  "open_ojakgyo",
  "submit_ojakgyo",
  "open_booking",
  "submit_booking",
  "submit_apply",
] as const

export type TrackEventName = (typeof TRACK_EVENTS)[number]

const allowed = new Set<string>(TRACK_EVENTS)

export function trackEvent(name: TrackEventName) {
  if (typeof window === "undefined") return
  const path = window.location.pathname.slice(0, 180)
  const body = JSON.stringify({ name, path })
  void fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {})
}

export function isTrackEvent(name: string): name is TrackEventName {
  return allowed.has(name)
}
