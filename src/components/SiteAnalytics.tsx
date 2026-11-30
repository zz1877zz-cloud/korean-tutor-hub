"use client"

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next"

function pageViewOnly(event: BeforeSendEvent) {
  if (event.type !== "pageview") return null
  try {
    const url = new URL(event.url, "https://korean-tutor-hub.vercel.app")
    url.search = ""
    url.hash = ""
    return { ...event, url: url.pathname }
  } catch {
    return null
  }
}

export default function SiteAnalytics() {
  return <Analytics beforeSend={pageViewOnly} />
}
