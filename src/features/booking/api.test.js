import { fetchAPI, submitAPI } from "./api";

describe("fetchAPI", () => {
  test("returns time slots for a given date", () => {
    const times = fetchAPI(new Date("2026-12-24T00:00:00"));
    expect(Array.isArray(times)).toBe(true);
    times.forEach((time) => expect(time).toMatch(/^\d{2}:(00|30)$/));
  });

  test("is deterministic for the same date", () => {
    const first = fetchAPI(new Date("2026-12-24T00:00:00"));
    const second = fetchAPI(new Date("2026-12-24T00:00:00"));
    expect(second).toEqual(first);
  });

  test("offers different slots on different days", () => {
    const christmasEve = fetchAPI(new Date("2026-12-24T00:00:00"));
    const newYearsEve = fetchAPI(new Date("2026-12-31T00:00:00"));
    expect(newYearsEve).not.toEqual(christmasEve);
  });

  test("stays inside the restaurant's opening hours", () => {
    const times = fetchAPI(new Date("2026-12-24T00:00:00"));
    times.forEach((time) => {
      const hour = Number(time.slice(0, 2));
      expect(hour).toBeGreaterThanOrEqual(17);
      expect(hour).toBeLessThanOrEqual(23);
    });
  });
});

describe("submitAPI", () => {
  test("accepts a booking", () => {
    expect(
      submitAPI({ date: "2026-12-24", time: "20:00", guests: 4, occasion: "" })
    ).toBe(true);
  });
});
