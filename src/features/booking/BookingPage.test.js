import { initializeTimes, updateTimes } from "./BookingPage";

describe("initializeTimes", () => {
  test("returns the restaurant's opening hours", () => {
    expect(initializeTimes()).toEqual([
      "17:00",
      "18:00",
      "19:00",
      "20:00",
      "21:00",
      "22:00",
    ]);
  });

  test("returns a non-empty array", () => {
    const times = initializeTimes();
    expect(Array.isArray(times)).toBe(true);
    expect(times.length).toBeGreaterThan(0);
  });
});

describe("updateTimes", () => {
  test("returns the same times for any date it is given", () => {
    const initial = initializeTimes();
    expect(
      updateTimes(initial, { type: "dateChanged", date: "2026-12-24" })
    ).toEqual(initial);
  });

  test("returns the state untouched for an unknown action", () => {
    const initial = initializeTimes();
    expect(updateTimes(initial, { type: "somethingElse" })).toBe(initial);
  });
});
