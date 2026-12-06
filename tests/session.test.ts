import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  adminEmails,
  googleSessionToken,
  passwordMatches,
  passwordSessionToken,
  readSession,
  requiredRole,
  safeEqual,
  safeNext,
} from "@/lib/session";

beforeEach(() => {
  vi.stubEnv("ADMIN_PASSWORD", "correct horse");
  vi.stubEnv("GOOGLE_CLIENT_ID", "client-id");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "client-secret");
  vi.stubEnv("ADMIN_EMAILS", " Boss@Example.com , ,other@example.com");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("requiredRole", () => {
  it("protects admin and member areas", () => {
    expect(requiredRole("/admin")).toBe("admin");
    expect(requiredRole("/admin/export")).toBe("admin");
    expect(requiredRole("/account")).toBe("member");
    expect(requiredRole("/forum/12")).toBe("member");
    expect(requiredRole("/pro/library")).toBe("member");
  });

  it("leaves public pages and sign-in pages open", () => {
    expect(requiredRole("/")).toBeNull();
    expect(requiredRole("/pro")).toBeNull();
    expect(requiredRole("/login")).toBeNull();
    expect(requiredRole("/admin/login")).toBeNull();
    expect(requiredRole("/admin/login/google/callback")).toBeNull();
  });

  it("matches whole path segments only", () => {
    expect(requiredRole("/administrator")).toBeNull();
    expect(requiredRole("/forums")).toBeNull();
  });
});

describe("safeNext", () => {
  it("keeps paths on this site", () => {
    expect(safeNext("/forum/3?page=2")).toBe("/forum/3?page=2");
  });

  it("refuses anything that could leave the site", () => {
    for (const value of [
      "//evil.example",
      "https://evil.example",
      "/\\evil.example",
      "evil",
      "",
      null,
      42,
    ]) {
      expect(safeNext(value)).toBe("/account");
    }
    expect(safeNext("//x", "/")).toBe("/");
  });
});

describe("adminEmails", () => {
  it("trims, lowercases and drops blanks", () => {
    expect(adminEmails()).toEqual(["boss@example.com", "other@example.com"]);
  });
});

describe("passwords", () => {
  it("compares strings safely", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });

  it("checks the admin password", () => {
    expect(passwordMatches("correct horse")).toBe(true);
    expect(passwordMatches("wrong")).toBe(false);
  });

  it("never matches when no password is set", () => {
    vi.stubEnv("ADMIN_PASSWORD", "");
    expect(passwordMatches("")).toBe(false);
    expect(passwordSessionToken()).toBeNull();
  });
});

describe("readSession", () => {
  it("returns null for a missing or junk cookie", () => {
    expect(readSession(undefined)).toBeNull();
    expect(readSession("")).toBeNull();
    expect(readSession("g.abc.123.sig")).toBeNull();
  });

  it("accepts the password session as admin", () => {
    expect(readSession(passwordSessionToken()!)).toEqual({
      email: null,
      role: "admin",
    });
  });

  it("signs the password session out when the password changes", () => {
    const token = passwordSessionToken()!;
    vi.stubEnv("ADMIN_PASSWORD", "new password");
    expect(readSession(token)).toBeNull();
  });

  it("gives Google sign-ins a role from ADMIN_EMAILS", () => {
    expect(readSession(googleSessionToken("boss@example.com")!)).toEqual({
      email: "boss@example.com",
      role: "admin",
    });
    expect(readSession(googleSessionToken("someone@example.com")!)).toEqual({
      email: "someone@example.com",
      role: "member",
    });
  });

  it("rejects a Google session with a swapped email", () => {
    const [prefix, , expires, signature] = googleSessionToken(
      "someone@example.com",
    )!.split(".");
    const forgedEmail = Buffer.from("boss@example.com").toString("base64url");
    expect(
      readSession(`${prefix}.${forgedEmail}.${expires}.${signature}`),
    ).toBeNull();
  });

  it("rejects a Google session with a pushed-back expiry", () => {
    const [prefix, email, expires, signature] = googleSessionToken(
      "someone@example.com",
    )!.split(".");
    expect(
      readSession(`${prefix}.${email}.${Number(expires) + 1}.${signature}`),
    ).toBeNull();
  });

  it("rejects a Google session once it expires", () => {
    vi.useFakeTimers();
    const token = googleSessionToken("someone@example.com")!;
    vi.advanceTimersByTime(31 * 24 * 60 * 60 * 1000);
    expect(readSession(token)).toBeNull();
  });

  it("signs Google sessions out when the client secret rotates", () => {
    const token = googleSessionToken("someone@example.com")!;
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "rotated");
    expect(readSession(token)).toBeNull();
  });
});
