const KEY = "littleLemon.booking";

export function readBooking() {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

export function writeBooking(booking) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(booking));
    return true;
  } catch (error) {
    return false;
  }
}

export function clearBooking() {
  try {
    sessionStorage.removeItem(KEY);
    return true;
  } catch (error) {
    return false;
  }
}
