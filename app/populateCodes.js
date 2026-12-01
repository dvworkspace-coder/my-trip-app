// populateCodes.js
import { PrismaClient } from "@prisma/client";
import { customAlphabet } from 'nanoid'; // Used for generating unique codes

const prisma = new PrismaClient();
const generateCode = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', 8); // Example unique code generator

async function populateExistingCodes() {
  console.log("Starting code population...");

  // 1. Find all appointments where confirmCode is NULL
  const appointments = await prisma.appointment.findMany({
    where: {
      confirmCode: null,
    },
    select: {
      id: true,
    },
  });

  if (appointments.length === 0) {
    console.log("No existing appointments require a confirmation code update. Skipping.");
    return;
  }

  console.log(`Found ${appointments.length} appointments to update.`);

  // 2. Update each appointment with a new unique code
  const updatePromises = appointments.map((appt) => {
    const newCode = generateCode();
    console.log(`Updating Appointment ID ${appt.id} with code: ${newCode}`);

    return prisma.appointment.update({
      where: { id: appt.id },
      data: { confirmCode: newCode },
    });
  });

  await Promise.all(updatePromises);
  console.log("✅ All existing appointments have been updated with unique confirmation codes.");
}

populateExistingCodes()
  .catch((e) => {
    console.error("Population failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });