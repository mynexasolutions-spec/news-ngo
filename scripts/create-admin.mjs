// Creates the admin login, or resets its email and password.
// Usage: npm run admin:create -- you@example.com   (asks for the password in the terminal)
//    or: npm run admin:create   (uses ADMIN_EMAIL and ADMIN_PASSWORD from .env, no questions)
// Only the bcrypt hash of the password is saved in the database.
import readline from "node:readline";
import bcrypt from "bcryptjs";
import pg from "pg";

process.loadEnvFile(".env");
const url = process.env.Direct_connection_str;
const email = (process.argv[2] || process.env.ADMIN_EMAIL || "").trim().toLowerCase();
if (!url) {
  console.error("Direct_connection_str is missing from .env");
  process.exit(1);
}
if (!/^\S+@\S+\.\S+$/.test(email)) {
  console.error("Usage: npm run admin:create -- you@example.com (or set ADMIN_EMAIL in .env)");
  process.exit(1);
}

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => {
      if (s.startsWith(question)) rl.output.write(s);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

let password = process.env.ADMIN_PASSWORD || "";
if (!password) {
  password = await askHidden("New admin password (min 8 characters): ");
  const again = await askHidden("Type it again: ");
  if (again !== password) {
    console.error("Passwords did not match.");
    process.exit(1);
  }
}
if (password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query(
    `insert into public.admin (id, email, password_hash, password_changed_at)
     values (1, $1, $2, now())
     on conflict (id) do update
       set email = excluded.email, password_hash = excluded.password_hash, password_changed_at = now()`,
    [email, hash],
  );
  console.log(`Admin saved: ${email}. Log in at /admin/login`);
} finally {
  await client.end();
}
