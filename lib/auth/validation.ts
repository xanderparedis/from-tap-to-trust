export function authDestination(value:unknown) {
  return ["/testresultaten/start","/testresultaten#lood","/testresultaten"].includes(String(value)) ? String(value) : "/account";
}

export function accountInput(form: FormData, register: boolean): { email: string; password: string } | { error: string } {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validUsername = !register && /^[a-z0-9][a-z0-9_.-]{2,31}$/.test(email);
  if (email.length > 254 || (!validEmail && !validUsername)) {
    return { error: register ? "Enter a valid email address." : "Enter your username or email address." };
  }
  if (!password || password.length > 128 || (register && password.length < 10)) {
    return { error: register ? "Choose a password between 10 and 128 characters." : "Enter your password (up to 128 characters)." };
  }
  if (register && password !== form.get("confirmPassword")) {
    return { error: "The passwords do not match." };
  }
  return { email, password };
}
