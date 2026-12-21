import { execSync } from "node:child_process";

function run(command) {
  console.log(`\n> ${command}`);
  execSync(command, { stdio: "inherit" });
}

run("npx prisma generate");

if (process.env.DATABASE_URL) {
  run("npx prisma migrate deploy");

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    run("node scripts/seed-admin.mjs");
  }
} else {
  console.log("\n> Skipping prisma migrate deploy (DATABASE_URL is not set).");
}

run("npx next build");
