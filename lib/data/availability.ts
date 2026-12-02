// A Vercel function's local filesystem is not a persistent database volume.
export function personalStorageAvailable() {
  return !process.env.VERCEL && (process.env.NODE_ENV !== "production" || Boolean(process.env.TTT_DATABASE_PATH));
}
