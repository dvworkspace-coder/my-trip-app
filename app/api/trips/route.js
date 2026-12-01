import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { nanoid } from "nanoid";

const prisma = new PrismaClient();

export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.name || !body.email || !body.phone || !body.start || !body.end) {
      return NextResponse.json(
        { error: "Missing required rider or route info." },
        { status: 400 }
      );
    }

    const normalizedEmail = body.email.trim().toLowerCase();

    const user = await prisma.user.upsert({
      where: { email: normalizedEmail },
      update: {
        name: body.name.trim(),
        phone: body.phone.trim(),
      },
      create: {
        name: body.name.trim(),
        email: normalizedEmail,
        phone: body.phone.trim(),
        password: `guest_${nanoid(16)}`,
        role: "RIDER",
      },
    });

    const trip = await prisma.trip.create({
      data: {
        userId: user.id,
        start: body.start,
        end: body.end,
        distance: parseFloat(body.distance),
        duration: body.duration,
        cost: parseFloat(body.cost),
      },
    });

    return NextResponse.json(trip, { status: 201 });
  } catch (err) {
    console.error("Trip Save Error:", err);
    return NextResponse.json(
      { error: "Server failed to save trip." },
      { status: 500 }
    );
  }
}