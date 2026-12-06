import { describe, expect, it } from "vitest";
import { hormones, hormoneTrend, phaseForDay, phases } from "@/lib/cycle";

describe("phases", () => {
  it("cover days 1 to 28 with no gaps or overlaps", () => {
    for (let day = 1; day <= 28; day++) {
      const matching = phases.filter(
        (p) => day >= p.firstDay && day <= p.lastDay,
      );
      expect(matching, `day ${day}`).toHaveLength(1);
    }
  });

  it("finds the phase for a day", () => {
    expect(phaseForDay(1).id).toBe("menstruation");
    expect(phaseForDay(14).id).toBe("ovulation");
    expect(phaseForDay(28).id).toBe("luteal");
  });

  it("falls back to menstruation outside the cycle", () => {
    expect(phaseForDay(0).id).toBe("menstruation");
    expect(phaseForDay(40).id).toBe("menstruation");
  });
});

describe("hormones", () => {
  it("stay between 0 and 100 and peak on their peak day", () => {
    for (const hormone of hormones) {
      const levels = Array.from({ length: 28 }, (_, i) => hormone.level(i + 1));
      for (const level of levels) {
        expect(level).toBeGreaterThanOrEqual(0);
        expect(level).toBeLessThanOrEqual(100);
      }
      expect(levels.indexOf(Math.max(...levels)) + 1).toBe(hormone.peakDay);
    }
  });

  it("describe the trend", () => {
    const [estrogen, progesterone] = hormones;
    expect(hormoneTrend(estrogen, 13)).toBe("at its peak");
    expect(hormoneTrend(estrogen, 10)).toBe("rising");
    expect(hormoneTrend(progesterone, 25)).toBe("falling");
    expect(hormoneTrend(progesterone, 3)).toBe("low");
  });
});
