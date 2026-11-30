import { Link } from "@/i18n/navigation"
import { getTranslations } from "next-intl/server"

export default async function BookingButton({ tutorId }: { tutorId: string }) {
  const t = await getTranslations("detail")
  const footer = await getTranslations("footer")

  return (
    <div>
      <Link
        href={`/bookings/new?tutor=${tutorId}`}
        className="btn btn-secondary btn-block"
      >
        {t("book")}
      </Link>
      <p className="mt-2 text-center text-xs leading-relaxed text-zinc-400">
        {t("bookHint")}{" "}
        <Link href="/fees" className="underline underline-offset-4">
          {footer("fees")}
        </Link>
      </p>
    </div>
  )
}
