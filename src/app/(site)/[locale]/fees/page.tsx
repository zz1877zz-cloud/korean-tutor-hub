import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { pageMeta } from "@/lib/seo"
import { commerce } from "@/lib/commerce"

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
    path: "/fees",
    title: ko ? "수수료 · 환불" : "Fees and refunds",
    description: ko
      ? `오작교는 무료예요. 체험팩은 ${commerce.experiencePack.priceKrw.toLocaleString("ko-KR")}원, 추천 슬롯은 ${commerce.recommendedSlot.priceKrw.toLocaleString("ko-KR")}원이에요. 완료된 수업 수수료는 ${commerce.feePercent}%이고, 수업료는 사이트에서 받지 않아요.`
      : `Ojakgyo is free. The experience pack is ${commerce.experiencePack.priceKrw.toLocaleString("en-US")} KRW and the recommended slot is ${commerce.recommendedSlot.priceKrw.toLocaleString("en-US")} KRW. The fee on a completed lesson is ${commerce.feePercent}%. The site does not collect payment.`,
  })
}

export default async function FeesPage({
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
        {ko ? "수수료 · 환불" : "Fees and refunds"}
      </h1>
      <p className="text-zinc-500">
        {ko
          ? "2026-11-30 확정. 가격과 수수료는 공개되어 있어요. 수업료는 아직 이 사이트에서 받지 않아요."
          : "Confirmed 2026-11-30. Prices and the fee are public. The site still does not collect lesson fees."}
      </p>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "사업자 정보" : "Business details"}</h2>
        <p>
          {ko
            ? "아직 없어요. 상호, 등록번호, 대표자, 주소, 연락처는 등록한 뒤에 이 자리에 적어요."
            : "Not yet. The business name, registration number, representative, address, and contact will go here after registration."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "1. 지금" : "1. Until payments"}</h2>
        <p>
          {ko
            ? "지금은 Korean Tutor Hub가 수업료를 받지 않아요. 오작교와 예약만 연결해요. 당사자가 직접 주고받은 돈의 환불은 당사자 책임이에요."
            : "The hub does not collect lesson fees yet. We only broker consultations and bookings. Refunds for money sent directly between parties are their responsibility."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "2. 결제 연동 후 수수료" : "2. Platform fee after checkout"}</h2>
        <p>
          {ko
            ? `완료된 수업의 수수료는 수업료의 ${commerce.feePercent}%예요. 오작교와 첫 연결에서는 수수료가 없어요. 부가세·원천징수는 사업자 등록 후 알려 드려요. 지금은 사이트에서 결제하지 않아요.`
            : `The fee on a completed lesson is ${commerce.feePercent}% of the lesson price. Ojakgyo and the first introduction have no fee. VAT and withholding will be announced after business registration. The site does not collect payment now.`}
        </p>
        <p>
          {ko
            ? "정산: 매월 1일부터 말일까지 끝난 수업은 다음 달 15일에 튜터 계좌로 보내요. 환불·차지백·진행하지 않은 수업은 빼거나 상계해요. 이 정산은 사이트 결제가 열린 뒤에 시작해요."
            : "Payout: completed lessons from the 1st through the end of the month are paid on the 15th of the next month. Refunds, chargebacks, and untaught lessons are excluded or offset. Payouts start after on-site checkout exists."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "3. 학생 취소 (결제 후)" : "3. Student cancel (after payment)"}</h2>
        <p>
          {ko
            ? "예약 확정 시각 기준 24시간 이전 취소는 전액 환불이에요. 24시간 이내는 수업료의 50%를 돌려요. 수업이 시작된 뒤에는 환불이 없고, 튜터 잘못이면 전액이에요. 이 환불은 사이트에서 돈을 받은 뒤에 적용해요."
            : "Cancel 24 hours or more before the confirmed time for a full refund. Within 24 hours, half the lesson price is refunded. After the lesson starts there is no refund, unless it is the tutor’s fault. These refunds apply once the site has collected the money."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "4. 튜터 취소 · 노쇼" : "4. Tutor cancel and no-show"}</h2>
        <p>
          {ko
            ? "튜터가 확정 후 취소하면 학생은 전액 환불입니다. 반복 취소·무응답은 프로필 비활성 사유가 됩니다. 합의 시각에 한쪽이 나타나지 않으면 상대 귀책으로 볼 수 있으며, 증빙은 오작교 기록입니다."
            : "If the tutor cancels after confirm, the student is refunded in full. Repeat cancels or silence can deactivate the profile. A no-show at the agreed time may be treated as that party’s fault. Ojakgyo messages are the record."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "5. 오작교" : "5. Consultations"}</h2>
        <p>
          {ko
            ? "오작교는 무료 상담이에요. 오작교만으로는 수업료가 생기지 않아요. 거절하면 그 이유를 기록해요."
            : "Ojakgyo is a free consult channel. A consult alone does not create a lesson fee. Decline reasons are stored."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">
          {ko ? "6. 체험팩 · 추천 슬롯" : "6. Experience pack and recommended slot"}
        </h2>
        <p>
          {ko
            ? `체험팩은 ${commerce.experiencePack.minutes}분 수업 ${commerce.experiencePack.lessons}회, ${commerce.experiencePack.priceKrw.toLocaleString("ko-KR")}원이에요. 추천 슬롯은 목록 앞자리 ${commerce.recommendedSlot.days}일에 ${commerce.recommendedSlot.priceKrw.toLocaleString("ko-KR")}원이에요. 지금은 이 사이트에서 결제하지 않아요.`
            : `The experience pack is ${commerce.experiencePack.lessons} lessons of ${commerce.experiencePack.minutes} minutes for ${commerce.experiencePack.priceKrw.toLocaleString("en-US")} KRW. A recommended slot is ${commerce.recommendedSlot.days} days near the top of the list for ${commerce.recommendedSlot.priceKrw.toLocaleString("en-US")} KRW. The site does not collect payment now.`}
        </p>
        <p>
          {ko
            ? "오작교는 위 상품에 끼워 넣지 않아요. 무료 입구로 남아요. 지금 목록 순서는 평점과 필터 결과이고, 돈을 내고 산 순위가 아니에요."
            : "Ojakgyo is not bundled into either product. It stays the free consult. The list order you see today comes from rating and filters, not from a purchased placement."}
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-white font-semibold">{ko ? "7. 변경" : "7. Changes"}</h2>
        <p>
          {ko
            ? `완료된 수업의 수수료 ${commerce.feePercent}%와 위의 체험팩·추천 슬롯 가격은 2026-11-30에 확정했어요. 수업료는 아직 이 사이트에서 나가지 않아요.`
            : `The ${commerce.feePercent}% fee on a completed lesson and the prices above were confirmed on 2026-11-30. Lesson fees still do not leave this site.`}
        </p>
      </section>
    </div>
  )
}