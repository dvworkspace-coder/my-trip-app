import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function GET() {
  let settings = await prisma.settings.findUnique({
    where: { id: 1 },
  });

  if (!settings) {
    settings = await prisma.settings.create({
      data: {
        id: 1,
        costPerMile: 2.0,
        costPerMinute: 0.1,
        minimumCharge: 50,
      },
    });
  }

  return Response.json(settings);
}

export async function PUT(request) {
  const body = await request.json();

  const updated = await prisma.settings.upsert({
    where: { id: 1 },
    update: {
      costPerMile: body.costPerMile,
      costPerMinute: body.costPerMinute,
      minimumCharge: body.minimumCharge,
    },
    create: {
      id: 1,
      costPerMile: body.costPerMile,
      costPerMinute: body.costPerMinute,
      minimumCharge: body.minimumCharge,
    },
  });

  return Response.json(updated);
}
