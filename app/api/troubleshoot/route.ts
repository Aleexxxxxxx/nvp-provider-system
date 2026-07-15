import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function generateTicketNumber() {
  const year = new Date().getFullYear();
  const randomNumber = Math.floor(100000 + Math.random() * 900000);

  return `NVP-TICKET-${year}-${randomNumber}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const accountNumber = String(body.accountNumber ?? "").trim();

    const accountName = String(
      body.accountHolder ?? body.accountName ?? ""
    ).trim();

    const mobileNumber = String(body.mobileNumber ?? "").trim();

    const email = String(
      body.email ?? body.emailAddress ?? ""
    ).trim();

    const issueType = String(
      body.issueType ?? body.selectedIssue ?? ""
    ).trim();

    const description = String(
      body.description ?? body.issueDescription ?? ""
    ).trim();

    if (
  !accountNumber ||
  !accountName ||
  !mobileNumber ||
  !issueType ||
  !description
) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete all required fields.",
          missingFields: {
  accountNumber: !accountNumber,
  accountName: !accountName,
  mobileNumber: !mobileNumber,
  issueType: !issueType,
  description: !description,
},
        },
        { status: 400 }
      );
    }

    let referenceNumber = generateTicketNumber();

    while (
      await prisma.troubleTicket.findUnique({
        where: {
          referenceNumber,
        },
      })
    ) {
      referenceNumber = generateTicketNumber();
    }

    const troubleTicket = await prisma.troubleTicket.create({
      data: {
        referenceNumber,
        accountNumber,
        accountName,
        mobileNumber,
        email,
        issueType,
        description,
        status: "Pending",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Trouble ticket submitted successfully.",
        referenceNumber: troubleTicket.referenceNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Troubleshoot API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to save trouble ticket.",
      },
      { status: 500 }
    );
  }
}