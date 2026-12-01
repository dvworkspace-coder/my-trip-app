import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server"; // Use NextResponse for API routes

const prisma = new PrismaClient();



export async function GET(request, { params }) {
  try {
    // 1. AWAIT and Destructure params to get the ID (Fix for Next.js 15+)
    const { id } = await params; 
    const apptId = parseInt(id);

    if (isNaN(apptId)) {
      // This is the source of the "Invalid appointment ID" error
      return NextResponse.json({ error: "Invalid appointment ID" }, { status: 400 }); 
    }

    const appt = await prisma.appointment.findUnique({
      where: { id: apptId }, // Use apptId here
      include: {
        trip: true, // include trip details
      },
    });

    if (!appt) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    return NextResponse.json(appt);
  } catch (err) {
    console.error("Error fetching appointment:", err);
    return NextResponse.json(
      { error: "Server error fetching appointment" },
      { status: 500 }
    );
  }
}

// app/api/appointments/[id]/route.js

// ... (existing imports and GET function) ...

export async function DELETE(request, { params }) {
    try {
        const { id } = await params; 
        const apptId = parseInt(id);

        if (isNaN(apptId)) {
            return NextResponse.json({ error: "Invalid appointment ID" }, { status: 400 }); 
        }

        // 1. Find the tripId associated with this appointment
        const appointment = await prisma.appointment.findUnique({
            where: { id: apptId },
            select: { tripId: true }
        });

        if (!appointment) {
            return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
        }
        
        const tripId = appointment.tripId;

        // 2. DELETE THE APPOINTMENT FIRST (The dependent record)
        // This removes the foreign key reference to the Trip record.
        await prisma.appointment.delete({
            where: { id: apptId },
        });

        // 3. THEN DELETE THE ASSOCIATED TRIP (The primary record)
        // This is now safe because the Appointment no longer exists.
        await prisma.trip.delete({
            where: { id: tripId },
        });

        // Return success status (204 No Content is standard for successful deletion)
        return new NextResponse(null, { status: 204 });

    } catch (err) {
        console.error("Error deleting appointment:", err);
        
        // Handle specific Prisma errors
        if (err.code === 'P2003') {
             return NextResponse.json(
                { error: "Foreign Key Constraint: Cannot delete Trip before Appointment. Check API sequence." },
                { status: 500 }
            );
        }
        if (err.code === 'P2025') {
             return NextResponse.json(
                { error: "Record to delete does not exist." },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { error: "Server error deleting appointment. Please try again." },
            { status: 500 }
        );
    }
}
