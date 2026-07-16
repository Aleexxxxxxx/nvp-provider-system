import { PrismaClient } from "../generated/prisma/client.js";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const username = "admin";
  const plainPassword = "admin123";

  const hashedPassword = await bcrypt.hash(plainPassword, 12);

  const admin = await prisma.admin.upsert({
    where: {
      username,
    },
    update: {
      password: hashedPassword,
    },
    create: {
      username,
      password: hashedPassword,
      role: "Admin",
    },
  });

  console.log("==================================");
  console.log("Admin account created successfully");
  console.log("Username:", admin.username);
  console.log("Password:", plainPassword);
  console.log("==================================");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });