// Letters and digits that cannot be misread for one another over the phone:
// no 0/O and no 1/I.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const LENGTH = 6;

function secureRandom() {
  const crypto = typeof window === "undefined" ? undefined : window.crypto;
  if (crypto?.getRandomValues) {
    const values = new Uint32Array(1);
    crypto.getRandomValues(values);
    return values[0] / 2 ** 32;
  }
  return Math.random();
}

/**
 * A short code the guest can quote when they call or email to change or
 * cancel, e.g. "LL-K7Q2MX". The course's mock API returns only true/false, so
 * the reference is made here; a real backend would issue it instead.
 */
export function createReference(random = secureRandom) {
  let code = "";
  for (let i = 0; i < LENGTH; i += 1) {
    code += ALPHABET[Math.floor(random() * ALPHABET.length)];
  }
  return `LL-${code}`;
}
