import { clearBooking, readBooking, writeBooking } from "./bookingStorage";

const BOOKING = {
  date: "2030-06-15",
  time: "20:00",
  guests: 4,
  occasion: "Anniversary",
};

describe("bookingStorage", () => {
  test("returns null when nothing has been stored", () => {
    expect(readBooking()).toBeNull();
  });

  test("reads back what it wrote", () => {
    writeBooking(BOOKING);
    expect(readBooking()).toEqual(BOOKING);
  });

  test("stores in sessionStorage, not localStorage", () => {
    writeBooking(BOOKING);
    expect(sessionStorage.getItem("littleLemon.booking")).toContain("2030-06-15");
    expect(localStorage.getItem("littleLemon.booking")).toBeNull();
  });

  test("clearBooking removes it", () => {
    writeBooking(BOOKING);
    clearBooking();
    expect(readBooking()).toBeNull();
  });

  test("returns null rather than throwing on malformed data", () => {
    sessionStorage.setItem("littleLemon.booking", "{not json");
    expect(readBooking()).toBeNull();
  });

  test("reports failure instead of throwing when storage refuses", () => {
    const setItem = jest
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("QuotaExceededError");
      });

    expect(writeBooking(BOOKING)).toBe(false);

    setItem.mockRestore();
  });
});
