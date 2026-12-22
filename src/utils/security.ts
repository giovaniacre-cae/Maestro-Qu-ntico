/**
 * Security and Sanitization Utilities for Maestro Quântico
 * Prevents XSS, validates CPF/CNPJ, email and checkout inputs.
 */

export function sanitizeHtmlText(input: string): string {
  if (!input) return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

export function validateEmail(email: string): boolean {
  if (!email) return false;
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.trim());
}

export function validateCpfCnpj(value: string): boolean {
  if (!value) return false;
  const clean = value.replace(/\D/g, '');
  return clean.length === 11 || clean.length === 14;
}

export function sanitizePatientInput<T extends Record<string, any>>(data: T): T {
  const sanitized = { ...data };
  for (const key of Object.keys(sanitized)) {
    const val = sanitized[key];
    if (typeof val === 'string') {
      (sanitized as any)[key] = sanitizeHtmlText(val);
    }
  }
  return sanitized;
}
