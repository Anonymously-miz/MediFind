const PHONE_RE = /^\+?\d{7,15}$/;

// Removes spaces, dashes and brackets so "+232 77-123 456" matches the stored value
export function normalizePhone(value) {
  return String(value || '').replace(/[\s()-]/g, '');
}

export function isValidPhone(value) {
  return PHONE_RE.test(value);
}