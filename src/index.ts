/**
 * unbiased-random-string
 * ----------------------
 * Cryptographically secure random strings, with **rejection sampling** to
 * eliminate modulo bias (the uneven distribution you get from `byte % charsetLen`
 * when the charset size doesn't divide 256 evenly).
 *
 * Isomorphic: uses the Web Crypto `crypto.getRandomValues`, available as a global
 * in browsers, Node.js 18+ and edge runtimes. No imports, no dependencies.
 *
 * Why not `Math.random()`: V8's `Math.random()` is a fast but *predictable* PRNG
 * (xorshift128+). An attacker who observes a few outputs can reconstruct the state
 * and predict the rest — unsafe for tokens, invite codes, passwords or share IDs.
 */

/** A–Z a–z 0–9 (62 chars). */
export const ALPHANUMERIC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
/** Alphanumeric minus visually ambiguous chars (0/O, 1/l/I). Safe for humans to read/type. */
export const UNAMBIGUOUS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
/** Uppercase + digits, unambiguous — invite/redeem codes. */
export const UPPER_CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/** Lowercase + digits, unambiguous — short URL slugs / share IDs. */
export const LOWER_CODE = 'abcdefghjkmnpqrstuvwxyz23456789';

/**
 * Generate a cryptographically secure random string of `length` characters from
 * `chars` (default: unambiguous alphanumeric). Each character is drawn with equal
 * probability via rejection sampling.
 *
 * @throws RangeError if length is negative or chars has fewer than 2 / more than 256 characters.
 */
export function randomString(length: number, chars: string = UNAMBIGUOUS): string {
  if (!Number.isInteger(length) || length < 0) {
    throw new RangeError('length must be a non-negative integer');
  }
  const charLen = chars.length;
  if (charLen < 2 || charLen > 256) {
    throw new RangeError('chars must contain between 2 and 256 characters');
  }
  // Largest multiple of charLen that fits in a byte. Bytes >= this are rejected,
  // so every remaining byte maps to exactly one character with equal probability.
  const maxValid = Math.floor(256 / charLen) * charLen;

  let result = '';
  while (result.length < length) {
    // 2x overestimate so rejections rarely force a second crypto call, but cap at
    // 65536: Web Crypto's getRandomValues fills at most that many bytes per call.
    const buf = new Uint8Array(Math.min((length - result.length) * 2, 65536));
    crypto.getRandomValues(buf);
    for (const byte of buf) {
      if (byte < maxValid) {
        result += chars[byte % charLen];
        if (result.length === length) break;
      }
    }
  }
  return result;
}

/**
 * A secure alphanumeric id. Default length 12 (~71 bits of entropy).
 * @example randomId()      // "Xk7Qp2mZ9rLa"
 * @example randomId(8)     // "a9Kp2XmZ"
 */
export function randomId(length = 12): string {
  return randomString(length, ALPHANUMERIC);
}

/**
 * A human-friendly code (uppercase + digits, no ambiguous characters). Default length 6.
 * @example randomCode()    // "K7P2QM"
 */
export function randomCode(length = 6): string {
  return randomString(length, UPPER_CODE);
}
