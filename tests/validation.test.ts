import { test } from "node:test";
import assert from "node:assert/strict";
import { bodyObject, trimmedText, emailValue, authorIdValue } from "../middleware/validation.ts";
import { positiveInteger } from "../controllers/params.ts";

test("строки очищаются, пустые и слишком длинные отклоняются", () => {
  assert.equal(trimmedText("  Анна  ", "displayName", 50), "Анна");
  assert.throws(() => trimmedText("   ", "displayName", 50));
  assert.throws(() => trimmedText("a".repeat(51), "displayName", 50));
  assert.throws(() => trimmedText(123, "displayName", 50));
});

test("email имеет ровно один @ без внутренних пробелов", () => {
  assert.equal(emailValue(" A@B "), "A@B");
  for (const invalid of ["a", "a@@b", "@b", "a@", "a @b", 123]) {
    assert.throws(() => emailValue(invalid));
  }
});

test("authorId должен быть положительным целым числом", () => {
  assert.equal(authorIdValue(1), 1);
  for (const invalid of ["1", 0, -1, 1.5, null, NaN]) {
    assert.throws(() => authorIdValue(invalid));
  }
});

test("id в пути и числовые параметры", () => {
  assert.equal(positiveInteger("1", "id"), 1);
  for (const invalid of ["", "abc", "-1", "0", "1.5", "1e2", ["1", "2"]]) {
    assert.throws(() => positiveInteger(invalid, "id"));
  }
});

test("тело запроса должно быть JSON-объектом", () => {
  assert.deepEqual(bodyObject({ email: "a@b" }), { email: "a@b" });
  for (const invalid of [null, [], 1, "abc", undefined]) {
    assert.throws(() => bodyObject(invalid));
  }
});
