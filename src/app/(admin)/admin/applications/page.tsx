"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Avatar from "@/components/Avatar"

type Application = {
  id: string
  bio: string
  specialties: string[]
  languages: string[]
  hourly_rate: number
  status: string
  created_at: string
  user_id: string
  avatar_url: string | null
  decision_reason?: string | null
}

export default function AdminApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState("")
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [isAdmin, setIsAdmin] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    checkAdminAndLoad()
  }, [])

  async function checkAdminAndLoad() {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.push("/login")
      return
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (profile?.role !== "admin") {
      setMessage("관리자만 들어올 수 있어요.")
      setLoading(false)
      return
    }

    setIsAdmin(true)

    const { data, error } = await supabase
      .from("tutor_applications")
      .select("*")
      .order("created_at", { ascending: false })

    if (!error && data) {
      setApps(data)
    }
    setLoading(false)
  }

  async function handleApprove(app: Application) {
    setMessage("처리 중...")

    const { error: insertError } = await supabase.from("tutors").insert({
      user_id: app.user_id,
      bio: app.bio,
      specialties: app.specialties,
      languages: app.languages,
      hourly_rate: app.hourly_rate,
      rating: 0,
      is_active: true,
      avatar_url: app.avatar_url || null,
    })

    if (insertError) {
      setMessage("등록하지 못했어요: " + insertError.message)
      return
    }

    const { error: updateError } = await saveDecision(
      app.id,
      "approved",
      "승인되었어요. 튜터 찾기와 내 채널이 열려요."
    )

    if (updateError) {
      setMessage("상태를 바꾸지 못했어요: " + updateError.message)
      return
    }

    const { data: target } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", app.user_id)
      .single()

    if (target?.role !== "admin") {
      await supabase
        .from("profiles")
        .update({ role: "tutor" })
        .eq("id", app.user_id)
    }

    setMessage("승인했어요. 관리자 계정은 그대로 두었어요.")
    checkAdminAndLoad()
  }

  async function saveDecision(id: string, status: "approved" | "rejected", reason: string) {
    const reviewed_at = new Date().toISOString()
    const withReason = await supabase
      .from("tutor_applications")
      .update({ status, reviewed_at, decision_reason: reason })
      .eq("id", id)

    if (!withReason.error) return { error: null, storedReason: true }

    const missingColumn = /decision_reason|column/i.test(withReason.error.message)
    if (!missingColumn) return { error: withReason.error, storedReason: false }

    const plain = await supabase
      .from("tutor_applications")
      .update({ status, reviewed_at })
      .eq("id", id)

    return { error: plain.error, storedReason: false }
  }

  async function handleReject(app: Application) {
    const reason = reasons[app.id]?.trim()
    if (!reason) {
      setMessage("거절 사유를 적어 주세요. 신청자에게 이 글이 보여요.")
      return
    }

    setMessage("처리 중...")
    const { error, storedReason } = await saveDecision(app.id, "rejected", reason)

    if (error) {
      setMessage("거절하지 못했어요: " + error.message)
      return
    }

    setMessage(
      storedReason
        ? "거절했어요. 사유는 신청 페이지에 보여요."
        : "거절했어요. 사유 칸은 데이터베이스 반영 후에 저장돼요."
    )
    checkAdminAndLoad()
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-zinc-400">
        불러오는 중…
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-red-400 mb-4">{message || "들어올 수 없어요."}</p>
        <Link href="/" className="text-violet-400 hover:text-violet-300">
          홈으로
        </Link>
      </div>
    )
  }

  const pending = apps.filter((a) => a.status === "pending")
  const past = apps.filter((a) => a.status !== "pending")

  function Card({ app }: { app: Application }) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-3">
          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              app.status === "pending"
                ? "bg-amber-500/20 text-amber-300"
                : app.status === "approved"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-red-500/20 text-red-300"
            }`}
          >
            {app.status === "pending" && "대기 중"}
            {app.status === "approved" && "승인됨"}
            {app.status === "rejected" && "거절됨"}
          </span>
          <span className="text-xs text-zinc-500">
            {new Date(app.created_at).toLocaleDateString("ko-KR")}
          </span>
        </div>

        <div className="flex items-start gap-3 mb-3">
          <Avatar src={app.avatar_url} bio={app.bio} size="md" />
          <p className="text-zinc-300 text-sm line-clamp-3 flex-1">{app.bio}</p>
        </div>

        <div className="flex flex-wrap gap-2 mb-2">
          {app.specialties?.map((s) => (
            <span
              key={s}
              className="text-xs bg-fuchsia-500/15 text-fuchsia-300 px-2 py-0.5 rounded-full"
            >
              {s}
            </span>
          ))}
        </div>

        <p className="text-fuchsia-400 text-sm font-medium mb-4">
          {app.hourly_rate?.toLocaleString()}원/시간
        </p>

        {app.decision_reason && (
          <p className="mb-3 text-sm text-zinc-300">신청자에게 보임: {app.decision_reason}</p>
        )}

        {app.status === "pending" && (
          <div className="space-y-2">
            <label className="block text-sm text-zinc-400">
              거절 사유
              <textarea
                value={reasons[app.id] ?? ""}
                onChange={(e) =>
                  setReasons((current) => ({ ...current, [app.id]: e.target.value }))
                }
                className="field mt-1"
                rows={2}
                placeholder="신청자에게 그대로 보여요. 이메일은 보내지 않아요."
              />
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => handleApprove(app)}
                className="btn btn-primary"
              >
                승인
              </button>
              <button
                onClick={() => handleReject(app)}
                className="btn btn-danger"
              >
                거절
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">튜터 신청 관리</h1>
        <Link
          href="/admin/tutors/new"
          className="text-sm text-fuchsia-400 hover:text-fuchsia-300"
        >
          직접 등록 →
        </Link>
      </div>

      {message && <p className="text-sm text-fuchsia-300 mb-4">{message}</p>}

      <h2 className="text-white font-semibold mb-3">대기 중 ({pending.length})</h2>
      <div className="space-y-4 mb-10">
        {pending.map((app) => (
          <Card key={app.id} app={app} />
        ))}
        {pending.length === 0 && (
          <p className="text-zinc-500 text-sm">대기 중인 신청이 없어요.</p>
        )}
      </div>

      <h2 className="text-white font-semibold mb-3">지난 신청 ({past.length})</h2>
      <div className="space-y-4">
        {past.map((app) => (
          <Card key={app.id} app={app} />
        ))}
        {past.length === 0 && (
          <p className="text-zinc-500 text-sm">처리된 신청이 없어요.</p>
        )}
      </div>
    </div>
  )
}