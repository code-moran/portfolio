import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD?.replace(/\r?\n$/, "");

if (!adminEmail || !adminPassword) {
  console.log("Skipping admin user sync (ADMIN_EMAIL or ADMIN_PASSWORD not set).");
  process.exit(0);
}

const prisma = new PrismaClient();

try {
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash,
      role: "ADMIN",
    },
    create: {
      email: adminEmail,
      name: "Portfolio Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log(`Synced admin user ${adminEmail}.`);
} finally {
  await prisma.$disconnect();
}
