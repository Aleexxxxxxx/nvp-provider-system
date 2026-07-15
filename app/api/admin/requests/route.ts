import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const installationRequests =
      await prisma.installationRequest.findMany({
        orderBy: {
          createdAt: "desc",
        },
      });

    const troubleTickets =
      await prisma.troubleTicket.findMany({
        orderBy: {
          createdAt: "desc",
        },
      });

    return NextResponse.json({
      success: true,
      installationRequests,
      troubleTickets,
    });
  } catch (error) {
    console.error("Admin API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load requests.",
      },
      {
        status: 500,
      }
    );
  }
}