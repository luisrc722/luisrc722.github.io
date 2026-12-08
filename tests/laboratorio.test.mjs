import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {normalizePhone, parseContacts, compareContacts} from "../docs/laboratorio/contacts.mjs";

const sample = JSON.parse(readFileSync(new URL("../docs/laboratorio/contact-sample.json", import.meta.url), "utf8"));

test("formatted numbers share a UID and short/international-digit input needs review", () => {
  assert.equal(normalizePhone("+1 (202) 555-0101"), "12025550101");
  assert.equal(normalizePhone("+1 202-555-0101"), "12025550101");
  assert.equal(normalizePhone("123"), null);
  assert.equal(normalizePhone("١٢٠٢٥٥٥٠١٠١"), null);
  assert.equal(normalizePhone("١2025550101"), null);
});
test("country codes are preserved rather than inferred", () => {
  const result = compareContacts("Demo; +1 202 555 0101", "Demo; 202 555 0101");
  assert.equal(result.summary.added, 1);
});
test("fictional sample detects additions, repeated input, changed name and incomplete number", () => {
  assert.equal(sample.fictional, true);
  const result = compareContacts(sample.master, sample.incoming);
  assert.deepEqual(result.summary, sample.expected);
  assert.deepEqual(result.rows.map((row) => row.status), ["existing", "added", "review", "review", "existing"]);
  assert.equal(result.masterSize, 3);
});
test("master errors abort comparison instead of suggesting incorrect additions", () => {
  assert.throws(() => compareContacts("Demo; 123", "Otro; 12025550103"), /línea 1/);
  assert.throws(() => compareContacts("Demo; 12025550101\nOtro; +1 202 555 0101", "Nuevo; 12025550103"), /repite/);
});
test("blank lines, CRLF and whitespace preserve meaningful row numbers", () => {
  const rows = parseContacts("\r\n  Ana ; +1 202 555 0101\r\n\r\nMalformado\r\n");
  assert.equal(rows.length, 2);
  assert.equal(rows[0].name, "Ana");
  assert.equal(rows[0].line, 2);
  assert.equal(rows[1].line, 4);
  assert.equal(rows[1].valid, false);
});
test("extra delimiters and missing names are not silently accepted", () => {
  const result = compareContacts("", "A; 12025550101; otro\n;12025550102");
  assert.deepEqual(result.summary, {added: 0, existing: 0, review: 2});
});
test("empty lists produce no invented decisions", () => {
  assert.deepEqual(compareContacts("", "").summary, {added: 0, existing: 0, review: 0});
});
test("oversized input is rejected and repeated comparisons do not mutate the sample", () => {
  assert.throws(() => compareContacts("", "x".repeat(5001)), /5000/);
  assert.deepEqual(compareContacts(sample.master, sample.incoming), compareContacts(sample.master, sample.incoming));
});
