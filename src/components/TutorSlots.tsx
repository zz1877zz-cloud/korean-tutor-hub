"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"

type Slot = {
  id: string
  starts_at: string
  ends_at: string
  status: string
}

export default function TutorSlots({
  tutorId,
  locale,
}: {
  tutorId: string
  locale: string
}) {
  const supabase = createClient()
  const ko = locale === "ko"
  const [slots, setSlots] = useState<Slot[]>([])
  const [ready, setReady] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const [starts, setStarts] = useState("")
  const [ends, setEnds] = useState("")
  const [message, setMessage] = useState("")

  function applyRows(
    data: Slot[] | null,
    error: { message: string } | null
  ) {
    setReady(true)
    if (error) {
      setUnavailable(true)
      return
    }
    setUnavailable(false)
    setSlots(data ?? [])
  }

  useEffect(() => {
    let cancelled = false
    supabase
      .from("tutor_slots")
      .select("id, starts_at, ends_at, status")
      .eq("tutor_id", tutorId)
      .order("starts_at", { ascending: true })
      .then(({ data, error }) => {
        if (cancelled) return
        applyRows(data, error)
      })
    return () => {
      cancelled = true
    }
  }, [tutorId])

  async function addSlot(e: React.FormEvent) {
    e.preventDefault()
    setMessage("")
    const start = new Date(starts)
    const end = new Date(ends)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      setMessage(ko ? "끝나는 시간이 시작보다 뒤여야 해요." : "The end must be after the start.")
      return
    }
    const { error } = await supabase.from("tutor_slots").insert({
      tutor_id: tutorId,
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      status: "open",
    })
    if (error) {
      setMessage(error.message)
      return
    }
    setStarts("")
    setEnds("")
    setMessage(ko ? "시간을 열었어요." : "The time is open.")
    const { data, error: reloadError } = await supabase
      .from("tutor_slots")
      .select("id, starts_at, ends_at, status")
      .eq("tutor_id", tutorId)
      .order("starts_at", { ascending: true })
    applyRows(data, reloadError)
  }

  if (!ready) return null

  return (
    <section className="mb-10 rounded-2xl border border-white/10 bg-white/5 p-5">
      <h2 className="text-lg font-semibold text-white">
        {ko ? "받을 수 있는 시간" : "Times you can teach"}
      </h2>
      <p className="mt-1 text-sm text-zinc-400">
        {ko
          ? "열어 둔 시간은 학생이 고를 수 있어요. 메모만 받는 요청도 그대로예요. 사이트에서 결제하지는 않아요."
          : "Students can pick an open time, or still send a note without one. This site does not take payment."}
      </p>
      {unavailable ? (
        <p className="mt-3 text-sm text-zinc-400">
          {ko
            ? "시간 슬롯은 데이터베이스 반영 후에 열려요. 그때까지는 메모 요청만 받아요."
            : "Time slots open after the database change. Until then, note requests still work."}
        </p>
      ) : (
        <>
          <ul className="mt-4 space-y-2">
            {slots.map((slot) => (
              <li key={slot.id} className="text-sm text-zinc-200">
                {new Date(slot.starts_at).toLocaleString(ko ? "ko-KR" : "en-US")}
                {" – "}
                {new Date(slot.ends_at).toLocaleTimeString(ko ? "ko-KR" : "en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                <span className="ml-2 text-zinc-500">{slot.status}</span>
              </li>
            ))}
            {slots.length === 0 && (
              <li className="text-sm text-zinc-500">
                {ko ? "아직 연 시간이 없어요." : "No open times yet."}
              </li>
            )}
          </ul>
          <form onSubmit={addSlot} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-zinc-400">
              {ko ? "시작" : "Start"}
              <input
                type="datetime-local"
                value={starts}
                onChange={(e) => setStarts(e.target.value)}
                className="field mt-1"
                required
              />
            </label>
            <label className="text-sm text-zinc-400">
              {ko ? "끝" : "End"}
              <input
                type="datetime-local"
                value={ends}
                onChange={(e) => setEnds(e.target.value)}
                className="field mt-1"
                required
              />
            </label>
            <button type="submit" className="btn btn-secondary sm:col-span-2">
              {ko ? "시간 열기" : "Open this time"}
            </button>
          </form>
        </>
      )}
      {message && <p className="mt-3 text-sm text-zinc-300">{message}</p>}
    </section>
  )
}
