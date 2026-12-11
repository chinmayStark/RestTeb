import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DomainError } from "./errors";

describe("DomainError", () => {
  it("carries status code for unauthorized style failures", () => {
    const err = new DomainError(403, "Not a member of this restaurant");
    assert.equal(err.statusCode, 403);
    assert.match(err.message, /member/);
  });

  it("supports 401 unauthorized", () => {
    const err = new DomainError(401, "Unauthorized");
    assert.equal(err.statusCode, 401);
  });
});
