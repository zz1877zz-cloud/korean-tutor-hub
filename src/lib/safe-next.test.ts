import assert from "node:assert/strict"
import test from "node:test"
import { safeInternalPath } from "./safe-next.ts"

test("keeps a same-site locale path", () => {
  assert.equal(
    safeInternalPath("/ko/bookings/new?tutor=abc", "/ko/tutors"),
    "/ko/bookings/new?tutor=abc"
  )
})

test("rejects an off-site next value", () => {
  assert.equal(safeInternalPath("//evil.example", "/ko/tutors"), "/ko/tutors")
  assert.equal(safeInternalPath("https://evil.example", "/ko/tutors"), "/ko/tutors")
  assert.equal(safeInternalPath("/admin", "/ko/tutors"), "/ko/tutors")
})
