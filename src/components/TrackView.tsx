"use client"

import { useEffect } from "react"
import { trackEvent, type TrackEventName } from "@/lib/track-event"

export default function TrackView({ name }: { name: TrackEventName }) {
  useEffect(() => {
    trackEvent(name)
  }, [name])

  return null
}
