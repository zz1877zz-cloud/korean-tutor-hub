"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Link, useRouter } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { trackEvent } from "@/lib/track-event"

export default function BookingRequestForm({
  tutorId,
  consultationId,
}: {
  tutorId: string
  consultationId: string | null
}) {
  const t = useTranslations("booking")
  const router = useRouter()
  const supabase = createClient()
  const [note, setNote] = useState("")
  const [slotId, setSlotId] = useState("")
  const [slots, setSlots] = useState<{ id: string; starts_at: string; ends_at: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    supabase
      .from("tutor_slots")
      .select("id, starts_at, ends_at")
      .eq("tutor_id", tutorId)
      .eq("status", "open")
      .gt("starts_at", new Date().toISOString())
      .order("starts_at", { ascending: true })
      .then(({ data, error: slotError }) => {
        if (cancelled || slotError) return
        setSlots(data ?? [])
      })
    return () => {
      cancelled = true
    }
  }, [tutorId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError(t("needLogin"))
      setLoading(false)
      return
    }

    const payload: {
      student_id: string
      tutor_id: string
      consultation_id: string | null
      status: "pending"
      note: string | null
      slot_id?: string
    } = {
      student_id: user.id,
      tutor_id: tutorId,
      consultation_id: consultationId,
      status: "pending",
      note: note.trim() || null,
    }
    if (slotId) payload.slot_id = slotId

    const { error: insertError } = await supabase.from("bookings").insert(payload)

    setLoading(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    trackEvent("submit_booking")
    void fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "booking",
        preview: note.trim(),
      }),
    })

    router.push("/my-bookings")
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {slots.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="text-sm text-zinc-400">{t("slotLabel")}</legend>
          <label className="flex items-center gap-2 text-sm text-zinc-200">
            <input
              type="radio"
              name="slot"
              checked={slotId === ""}
              onChange={() => setSlotId("")}
            />
            {t("slotNone")}
          </label>
          {slots.map((slot) => (
            <label key={slot.id} className="flex items-center gap-2 text-sm text-zinc-200">
              <input
                type="radio"
                name="slot"
                checked={slotId === slot.id}
                onChange={() => setSlotId(slot.id)}
              />
              {new Date(slot.starts_at).toLocaleString()} –{" "}
              {new Date(slot.ends_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </label>
          ))}
        </fieldset>
      )}

      <div>
        <label className="block text-sm text-zinc-400 mb-2">{t("noteLabel")}</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
          required={!slotId}
          placeholder={t("notePlaceholder")}
          className="field"
        />
      </div>

      <p className="text-xs leading-relaxed text-zinc-500">
        {t("notConfirmed")}{" "}
        <Link href="/fees" className="underline underline-offset-4">
          {t("feesLink")}
        </Link>
      </p>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="btn btn-primary btn-block"
      >
        {loading ? t("submitting") : t("submit")}
      </button>
    </form>
  )
}