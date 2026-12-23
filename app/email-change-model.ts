export type EmailChangeFields = { currentPassword: string; email: string; confirmEmail: string };
export class EmailValidationError extends Error { constructor(message: string, public field?: keyof EmailChangeFields) { super(message); } }
export function parseEmailChange(value: unknown): EmailChangeFields {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new EmailValidationError("Nieprawidłowy formularz.");
  const row = value as Record<string, unknown>;
  if (Object.keys(row).some(key => !["currentPassword", "email", "confirmEmail"].includes(key))) throw new EmailValidationError("Formularz może zmieniać wyłącznie Twój e-mail.");
  if (typeof row.currentPassword !== "string" || !row.currentPassword || row.currentPassword.length > 128) throw new EmailValidationError("Podaj obecne hasło.", "currentPassword");
  if (typeof row.email !== "string" || row.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email.trim())) throw new EmailValidationError("Podaj prawidłowy e-mail.", "email");
  const email = row.email.trim().toLowerCase();
  if (typeof row.confirmEmail !== "string" || row.confirmEmail.trim().toLowerCase() !== email) throw new EmailValidationError("Adresy e-mail nie są takie same.", "confirmEmail");
  return { currentPassword: row.currentPassword, email, confirmEmail: email };
}
