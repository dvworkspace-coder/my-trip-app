import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const appointments = await prisma.appointment.findMany({
      include: {
        trip: {
          include: {
            user: true,
          },
        },
      },
      orderBy: { startTime: "desc" },
    });

    return NextResponse.json(appointments);
  } catch (error) {
    console.error("Error fetching all appointments:", error);
    return NextResponse.json(
      { error: "Failed to fetch appointments list" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { tripId, date, startTime, endTime } = body;

    if (!tripId || !startTime || !endTime) {
      return NextResponse.json(
        { error: "Missing required booking details." },
        { status: 400 }
      );
    }

    const parsedTripId = Number(tripId);
    if (Number.isNaN(parsedTripId)) {
      return NextResponse.json(
        { error: "Invalid trip ID." },
        { status: 400 }
      );
    }

    const newAppointment = await prisma.appointment.create({
      data: {
        tripId: parsedTripId,
        date: new Date(date),
        startTime: new Date(startTime),
        endTime: new Date(endTime),
      },
    });

    return NextResponse.json(newAppointment, { status: 201 });
  } catch (error) {
    console.error("Error creating appointment:", error);
    return NextResponse.json(
      { error: "Failed to schedule appointment due to a server error." },
      { status: 500 }
    );
  }
}