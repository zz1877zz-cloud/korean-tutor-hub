"use client"

import { useState } from "react"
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
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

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

    const { error: insertError } = await supabase.from("bookings").insert({
      student_id: user.id,
      tutor_id: tutorId,
      consultation_id: consultationId,
      status: "pending",
      note: note.trim() || null,
    })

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
      <div>
        <label className="block text-sm text-zinc-400 mb-2">{t("noteLabel")}</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
          required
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