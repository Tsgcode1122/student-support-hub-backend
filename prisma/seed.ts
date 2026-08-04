import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import {
  PrismaClient,
  UserRole,
} from "../src/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not defined. Add it to the backend .env file.",
  );
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

const departments = [
  {
    name: "Financial Aid",
    code: "FIN_AID",
    description:
      "Support for grants, scholarships, FAFSA, tuition, and financial aid appeals.",
  },
  {
    name: "Academic Advising",
    code: "ADVISING",
    description:
      "Support for degree planning, course selection, and academic progress.",
  },
  {
    name: "IT Help Desk",
    code: "IT_HELP",
    description:
      "Support for passwords, email, learning systems, and technical issues.",
  },
  {
    name: "Registrar",
    code: "REGISTRAR",
    description:
      "Support for transcripts, enrollment records, registration, and graduation.",
  },
  {
    name: "Admissions",
    code: "ADMISSIONS",
    description:
      "Support for applications, admission documents, and enrollment requirements.",
  },
] as const;

async function main(): Promise<void> {
  console.log("Starting database seed...");

  for (const department of departments) {
    await prisma.department.upsert({
      where: {
        code: department.code,
      },
      update: {
        name: department.name,
        description: department.description,
        isActive: true,
      },
      create: department,
    });
  }

  const student = await prisma.user.upsert({
    where: {
      schoolEmail: "maria.santos@ridgeline.edu",
    },
    update: {
      firstName: "Maria",
      lastName: "Santos",
      role: UserRole.STUDENT,
      isActive: true,
    },
    create: {
      schoolEmail: "maria.santos@ridgeline.edu",
      schoolId: "STU-100042",
      firstName: "Maria",
      lastName: "Santos",
      role: UserRole.STUDENT,
    },
  });

  console.log(`Seeded student: ${student.schoolEmail}`);
  console.log(`Seeded ${departments.length} departments.`);
  console.log("Database seed completed.");
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });