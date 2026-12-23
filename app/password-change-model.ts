export type PasswordChangeFields = { currentPassword: string; newPassword: string; confirmPassword: string };
export class PasswordValidationError extends Error {
  constructor(message: string, public field?: keyof PasswordChangeFields) { super(message); }
}

export function parsePasswordChange(value: unknown): PasswordChangeFields {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new PasswordValidationError("Nieprawidłowy formularz.");
  const fields = value as Record<string, unknown>;
  if (Object.keys(fields).some(key => !["currentPassword", "newPassword", "confirmPassword"].includes(key))) throw new PasswordValidationError("Formularz może zmieniać wyłącznie Twoje hasło.");
  if (typeof fields.currentPassword !== "string" || !fields.currentPassword || fields.currentPassword.length > 128) throw new PasswordValidationError("Podaj obecne hasło.", "currentPassword");
  if (typeof fields.newPassword !== "string" || Array.from(fields.newPassword).length < 12 || fields.newPassword.length > 72) throw new PasswordValidationError("Nowe hasło musi mieć od 12 do 72 znaków.", "newPassword");
  if (new TextEncoder().encode(fields.newPassword).length > 72) throw new PasswordValidationError("Hasło jest za długie. Użyj mniej znaków; polskie litery i emoji zajmują więcej miejsca.", "newPassword");
  if (fields.confirmPassword !== fields.newPassword) throw new PasswordValidationError("Nowe hasła nie są takie same.", "confirmPassword");
  if (fields.newPassword === fields.currentPassword) throw new PasswordValidationError("Nowe hasło musi różnić się od obecnego.", "newPassword");
  return { currentPassword: fields.currentPassword, newPassword: fields.newPassword, confirmPassword: fields.newPassword };
}
