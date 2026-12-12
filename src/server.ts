// Starts the app on $PORT (the Launchpad sets it to 8080). This is the one contract that matters.

import { createApp } from "./app.ts";
import { openDb } from "./db.ts";

const port = Number(process.env.PORT ?? 8080);
// A container's local filesystem is replaced on the next deployment.
if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL?.trim()) {
  throw new Error('Launchpad requires a persistent DATABASE_URL');
}
const { db, kind } = await openDb();

createApp(db).listen(port, () => {
  const where = kind === "local" ? "the built-in local database (./.data)" : "your team's database";
  console.log(`Listening on http://localhost:${port}, using ${where}`);
});
