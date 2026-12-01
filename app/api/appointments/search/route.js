import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

const prisma = new PrismaClient();

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawCode = searchParams.get("code")?.trim();

    if (!rawCode) {
      return NextResponse.json(
        { error: "Missing confirmation code." },
        { status: 400 }
      );
    }

    const appt = await prisma.appointment.findFirst({
      where: {
        OR: [
          { confirmCode: rawCode },
          { confirmCode: rawCode.toLowerCase() },
        ],
      },
      include: {
        trip: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!appt) {
      return NextResponse.json(
        { error: "Confirmation code not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(appt);
  } catch (error) {
    console.error("Error searching appointment:", error);
    return NextResponse.json(
      { error: "Server error during search." },
      { status: 500 }
    );
  }
}