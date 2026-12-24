import { test } from "node:test";
import assert from "node:assert/strict";
import { formToEnquiry } from "../src/lib/enquiry/form";
import { enquirySchema, screenSubmission } from "../src/lib/enquiry/schema";

const good = { focus: "website", answers: { focus: ["website"] }, name: "Sam", email: "sam@example.com", consent: true, elapsedMs: 9000 };

test("a message keeps its line breaks and loses everything else invisible", () => {
  const sent = enquirySchema.parse({ ...good, message: "First line\r\nSecond\u0007 line\n" });
  assert.equal(sent.message, "First line\nSecond line");
  assert.equal(enquirySchema.parse({ ...good, name: "Sam\r\nBcc: x" }).name, "SamBcc: x");
});

test("a filled trap and an instant send are told apart from a person", () => {
  const verdict = (extra: object) => screenSubmission(enquirySchema.parse({ ...good, ...extra }));
  assert.equal(verdict({ hp: "" }), "ok");
  assert.equal(verdict({ hp: "x" }), "trap");
  assert.equal(verdict({ elapsedMs: 40 }), "quick");
});

test("the form without scripts becomes the same inquiry", () => {
  const form = new URLSearchParams({ focus: "ai", name: "Sam", email: "sam@example.com", consent: "yes", extra: "", t: "1000" });
  const sent = enquirySchema.parse(formToEnquiry(form, 61_000));
  assert.equal(sent.focus, "ai");
  assert.equal(sent.elapsedMs, 60_000);
});
