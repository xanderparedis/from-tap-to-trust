export function accountInput(form: FormData, register: boolean): { email: string; password: string } | { error: string } {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }
  if (!password || password.length > 128 || (register && password.length < 10)) {
    return { error: register ? "Choose a password between 10 and 128 characters." : "Enter your password (up to 128 characters)." };
  }
  if (register && password !== form.get("confirmPassword")) {
    return { error: "The passwords do not match." };
  }
  return { email, password };
}
