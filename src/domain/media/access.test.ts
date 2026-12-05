import { describe, expect, it } from "vitest";
import { canReadMedia } from "./access";

describe("canReadMedia", () => {
  it("allows anonymous access to published media", () => {
    expect(canReadMedia({ status: "published", ownerId: "owner" })).toBe(true);
  });

  it("hides pending and hidden media from anonymous visitors", () => {
    expect(canReadMedia({ status: "pending", ownerId: "owner" })).toBe(false);
    expect(canReadMedia({ status: "hidden", ownerId: "owner" })).toBe(false);
  });

  it("allows the owner to read their unpublished media", () => {
    expect(
      canReadMedia({ status: "pending", ownerId: "owner", viewerId: "owner", viewerRole: "user" }),
    ).toBe(true);
  });

  it("rejects another user", () => {
    expect(
      canReadMedia({ status: "pending", ownerId: "owner", viewerId: "other", viewerRole: "user" }),
    ).toBe(false);
  });

  it("allows moderators and admins", () => {
    expect(
      canReadMedia({
        status: "hidden",
        ownerId: "owner",
        viewerId: "mod",
        viewerRole: "moderator",
      }),
    ).toBe(true);
    expect(
      canReadMedia({ status: "hidden", ownerId: "owner", viewerId: "admin", viewerRole: "admin" }),
    ).toBe(true);
  });
});
