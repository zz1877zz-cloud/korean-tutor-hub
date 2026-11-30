import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { pageMeta } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const ko = locale === "ko"
  return pageMeta({
    locale,
    path: "/terms",
    title: ko ? "이용약관" : "Terms of use",
    description: ko
      ? "Korean Tutor Hub 이용약관이에요. 오작교는 무료 상담이고, 결제가 열리기 전에는 수업료를 받지 않아요."
      : "Terms for Korean Tutor Hub. Ojakgyo is a free consult, and lesson fees are not collected before payments launch.",
  })
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const ko = locale === "ko"

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 text-zinc-300 text-sm leading-relaxed space-y-6">
      <h1 className="text-2xl font-bold text-white">
        {ko ? "이용약관" : "Terms of Use"}
      </h1>
      <p className="text-zinc-500">
        {ko
          ? "시행일: 2026-09-01 · Korean Tutor Hub · 버전 0.1 (결제 연동 전)"
          : "Effective: 2026-09-01 · Korean Tutor Hub · v0.1 (before payments)"}
      </p>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "1. 서비스" : "1. Service"}</h2>
        <p>
          {ko
            ? "이 사이트는 한국어를 배우는 학생과 튜터를 연결하는 곳이에요. 운영자는 수업을 직접 하지 않아요."
            : "This site is a marketplace that connects Korean-language students and tutors. The operator does not teach the lessons."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "2. 계정" : "2. Accounts"}</h2>
        <p>
          {ko
            ? "만 14세 미만은 보호자 동의 없이 가입할 수 없어요. 허위 정보, 중복 계정, 다른 사람 명의는 제한될 수 있어요."
            : "Users under 14 need a guardian’s consent. False information, duplicate accounts, or using another person’s identity may be restricted."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "3. 오작교와 예약" : "3. Ojakgyo and bookings"}</h2>
        <p>
          {ko
            ? "오작교를 수락해도 수업이 확정된 것은 아니에요. 수업은 첫 수업 요청 뒤 튜터가 확정할 때 성립해요. Zoom 링크와 일정은 당사자가 오작교에서 맞춰요."
            : "Accepting an Ojakgyo consultation is not a confirmed lesson. A lesson starts only after the tutor confirms a booking. Zoom links and times are agreed in Ojakgyo."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "4. 수수료" : "4. Fees"}</h2>
        <p>
          {ko
            ? "지금은 소개와 연결만 해요. 수업료를 사이트에서 받지 않아요. 체험팩과 추천 슬롯은 판매할 예정이고, 확정 전에는 준비 중이에요. 초안에 적힌 성사 수수료 8%는 아직 확정이 아니에요."
            : "For now the site only introduces people and connects them. It does not collect lesson fees. The experience pack and recommended slot will be for sale, and stay marked in preparation until the price is confirmed. The draft 8% fee is not final."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "5. 금지" : "5. Prohibited"}</h2>
        <p>
          {ko
            ? "성희롱, 혐오, 허위 경력, 리뷰 조작, 미성년자에게 부적절한 연락, 결제가 열린 뒤 사이트 밖으로 돈을 받는 일을 반복하는 것을 금지해요."
            : "Harassment, hate speech, fake credentials, review manipulation, inappropriate contact with minors, and habitual off-platform payment after checkout launches are prohibited."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "6. 책임" : "6. Liability"}</h2>
        <p>
          {ko
            ? "학습 효과, 유학·비자 결과는 보장하지 않아요. 수업 내용의 1차 책임은 튜터에게 있어요. 운영자의 고의·중과실이 없으면 책임은 그 건의 수수료 범위로 한정해요."
            : "We do not guarantee learning results, visas, or school admission. Tutors are primarily responsible for lessons. Absent willful misconduct or gross negligence, operator liability is limited to the fee for that booking."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "7. 준거법" : "7. Law"}</h2>
        <p>
          {ko
            ? "대한민국 법을 따라요. 약관은 사이트에 올려서 바꿀 수 있어요."
            : "These terms follow the laws of the Republic of Korea and may be updated on this page."}
        </p>
      </section>
    </div>
  )
}