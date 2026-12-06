import { describe, expect, it } from "vitest";
import { isValidEmail } from "@/lib/email";
import { parseConsent } from "@/lib/consent";
import { timeAgo } from "@/lib/forum";
import { sniffImage } from "@/lib/profile";

describe("isValidEmail", () => {
  it("accepts ordinary addresses", () => {
    expect(isValidEmail("ruby@example.co.uk")).toBe(true);
  });

  it("catches typos", () => {
    for (const bad of ["", "ruby", "ruby@", "ruby@example", "a b@c.d", "@c.d"]) {
      expect(isValidEmail(bad), bad).toBe(false);
    }
  });

  it("refuses addresses over 254 characters", () => {
    expect(isValidEmail(`${"a".repeat(250)}@b.co`)).toBe(false);
  });
});

describe("parseConsent", () => {
  it("only knows two answers", () => {
    expect(parseConsent("accepted")).toBe("accepted");
    expect(parseConsent("declined")).toBe("declined");
    expect(parseConsent("yes")).toBeNull();
    expect(parseConsent(undefined)).toBeNull();
  });
});

describe("timeAgo", () => {
  const now = Date.parse("2026-06-01T12:00:00Z");

  it("says just now for under a minute", () => {
    expect(timeAgo("2026-06-01T11:59:30Z", now)).toBe("just now");
  });

  it("uses the biggest unit that fits", () => {
    expect(timeAgo("2026-06-01T09:00:00Z", now)).toBe("3 hours ago");
    expect(timeAgo("2026-05-31T12:00:00Z", now)).toBe("yesterday");
    expect(timeAgo("2026-05-18T12:00:00Z", now)).toBe("2 weeks ago");
  });
});

describe("sniffImage", () => {
  const bytes = (...values: number[]) => new Uint8Array(values);
  const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));

  it("recognises PNG, JPEG and WebP from their first bytes", () => {
    expect(sniffImage(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d))?.type).toBe(
      "image/png",
    );
    expect(sniffImage(bytes(0xff, 0xd8, 0xff, 0xe0))?.ext).toBe("jpg");
    expect(
      sniffImage(bytes(...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBP")))?.ext,
    ).toBe("webp");
  });

  it("refuses anything else, whatever it claims to be", () => {
    expect(sniffImage(bytes(...ascii("<svg onload=")))).toBeNull();
    expect(sniffImage(bytes(...ascii("GIF89a")))).toBeNull();
    expect(sniffImage(bytes())).toBeNull();
  });
});
