import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RequestStatusBody = {
  type?: "installation" | "trouble";
  referenceNumber?: string;
  status?: string;
};

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as RequestStatusBody;

    const type = body.type;
    const referenceNumber = String(body.referenceNumber ?? "")
      .trim()
      .toUpperCase();
    const status = String(body.status ?? "").trim();

    if (!type || !referenceNumber || !status) {
      return NextResponse.json(
        {
          success: false,
          message: "Request type, reference number, and status are required.",
        },
        { status: 400 }
      );
    }

    if (type === "installation") {
      const existingRequest =
        await prisma.installationRequest.findUnique({
          where: {
            referenceNumber,
          },
        });

      if (!existingRequest) {
        return NextResponse.json(
          {
            success: false,
            message: "Installation request was not found.",
          },
          { status: 404 }
        );
      }

      const updatedRequest =
        await prisma.installationRequest.update({
          where: {
            referenceNumber,
          },
          data: {
            status,
          },
        });

      return NextResponse.json({
        success: true,
        message: "Installation status updated successfully.",
        request: updatedRequest,
      });
    }

    if (type === "trouble") {
      const existingTicket = await prisma.troubleTicket.findUnique({
        where: {
          referenceNumber,
        },
      });

      if (!existingTicket) {
        return NextResponse.json(
          {
            success: false,
            message: "Trouble ticket was not found.",
          },
          { status: 404 }
        );
      }

      const updatedTicket = await prisma.troubleTicket.update({
        where: {
          referenceNumber,
        },
        data: {
          status,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Trouble-ticket status updated successfully.",
        request: updatedTicket,
      });
    }

    return NextResponse.json(
      {
        success: false,
        message: "Invalid request type.",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("Request status PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update request status.",
      },
      { status: 500 }
    );
  }
}