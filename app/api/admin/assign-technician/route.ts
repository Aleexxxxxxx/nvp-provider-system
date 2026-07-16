import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type AssignTechnicianBody = {
  type?: "installation" | "trouble";
  referenceNumber?: string;
  technicianId?: number | string;
  scheduledAt?: string;
  adminRemarks?: string;
};

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as AssignTechnicianBody;

    const type = body.type;
    const referenceNumber = String(body.referenceNumber ?? "").trim();
    const technicianId = Number(body.technicianId);
    const scheduledAt = String(body.scheduledAt ?? "").trim();
    const adminRemarks = String(body.adminRemarks ?? "").trim();

    if (
      !type ||
      !referenceNumber ||
      !Number.isInteger(technicianId) ||
      technicianId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Request type, reference number, and technician are required.",
        },
        { status: 400 }
      );
    }

    const technician = await prisma.technician.findUnique({
      where: {
        id: technicianId,
      },
    });

    if (!technician) {
      return NextResponse.json(
        {
          success: false,
          message: "Technician was not found.",
        },
        { status: 404 }
      );
    }

    const parsedSchedule = scheduledAt ? new Date(scheduledAt) : null;

    if (parsedSchedule && Number.isNaN(parsedSchedule.getTime())) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid schedule date.",
        },
        { status: 400 }
      );
    }

    if (type === "installation") {
      const existingRequest = await prisma.installationRequest.findUnique({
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

      const updatedRequest = await prisma.$transaction(async (tx) => {
        const updated = await tx.installationRequest.update({
          where: {
            referenceNumber,
          },
          data: {
            technicianId,
            scheduledAt: parsedSchedule,
            adminRemarks: adminRemarks || null,
            status: "Technician Assigned",
          },
          include: {
            technician: {
              select: {
                id: true,
                fullName: true,
                mobileNumber: true,
                email: true,
                status: true,
              },
            },
          },
        });

        await tx.technician.update({
          where: {
            id: technicianId,
          },
          data: {
            status: "Busy",
          },
        });

        return updated;
      });

      return NextResponse.json({
        success: true,
        message: "Technician assigned successfully.",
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

      const updatedTicket = await prisma.$transaction(async (tx) => {
        const updated = await tx.troubleTicket.update({
          where: {
            referenceNumber,
          },
          data: {
            technicianId,
            scheduledAt: parsedSchedule,
            adminRemarks: adminRemarks || null,
            status: "Technician Assigned",
          },
          include: {
            technician: {
              select: {
                id: true,
                fullName: true,
                mobileNumber: true,
                email: true,
                status: true,
              },
            },
          },
        });

        await tx.technician.update({
          where: {
            id: technicianId,
          },
          data: {
            status: "Busy",
          },
        });

        return updated;
      });

      return NextResponse.json({
        success: true,
        message: "Technician assigned successfully.",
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
    console.error("Assign technician error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to assign technician.",
      },
      { status: 500 }
    );
  }
}