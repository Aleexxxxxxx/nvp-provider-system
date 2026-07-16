import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const referenceNumber = searchParams
      .get("reference")
      ?.trim()
      .toUpperCase();

    if (!referenceNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "Reference number is required.",
        },
        { status: 400 }
      );
    }

    if (referenceNumber.startsWith("NVP-INSTALL-")) {
      const installationRequest =
        await prisma.installationRequest.findUnique({
          where: {
            referenceNumber,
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

      if (!installationRequest) {
        return NextResponse.json(
          {
            success: false,
            message: "Installation reference number not found.",
          },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        request: {
          type: "installation",
          referenceNumber: installationRequest.referenceNumber,
          fullName: installationRequest.fullName,
          mobileNumber: installationRequest.mobileNumber,
          email: installationRequest.email,
          selectedPlan: installationRequest.selectedPlan,
          status: installationRequest.status,
          address: [
            installationRequest.street,
            installationRequest.barangay,
            installationRequest.city,
            installationRequest.province,
          ]
            .filter(Boolean)
            .join(", "),
          technician: installationRequest.technician,
          scheduledAt: installationRequest.scheduledAt,
          adminRemarks: installationRequest.adminRemarks,
          createdAt: installationRequest.createdAt,
          updatedAt: installationRequest.updatedAt,
        },
      });
    }

    if (referenceNumber.startsWith("NVP-TICKET-")) {
      const troubleTicket = await prisma.troubleTicket.findUnique({
        where: {
          referenceNumber,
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

      if (!troubleTicket) {
        return NextResponse.json(
          {
            success: false,
            message: "Trouble-ticket reference number not found.",
          },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        request: {
          type: "trouble",
          referenceNumber: troubleTicket.referenceNumber,
          fullName: troubleTicket.accountName,
          mobileNumber: troubleTicket.mobileNumber,
          email: troubleTicket.email,
          issueType: troubleTicket.issueType,
          description: troubleTicket.description,
          status: troubleTicket.status,
          address: "",
          technician: troubleTicket.technician,
          scheduledAt: troubleTicket.scheduledAt,
          adminRemarks: troubleTicket.adminRemarks,
          createdAt: troubleTicket.createdAt,
          updatedAt: troubleTicket.updatedAt,
        },
      });
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Invalid reference format. Use an NVP-INSTALL or NVP-TICKET number.",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("Tracking API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve request details.",
      },
      { status: 500 }
    );
  }
}