import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function generateReferenceNumber() {
  const year = new Date().getFullYear();
  const randomNumber = Math.floor(100000 + Math.random() * 900000);

  return `NVP-INSTALL-${year}-${randomNumber}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const installationRequest = await prisma.installationRequest.create({
      data: {
        referenceNumber: generateReferenceNumber(),
        fullName: String(body.fullName),
        mobileNumber: String(body.mobileNumber),
        email: String(body.email),
        birthDate: new Date(body.birthDate),
        validIdType: String(body.validIdType),
        province: String(body.province),
        city: String(body.city),
        barangay: String(body.barangay),
        street: String(body.street),
        selectedPlan: String(body.selectedPlan),
        status: "Pending",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Installation request saved successfully.",
        referenceNumber: installationRequest.referenceNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Installation API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to save installation request.",
      },
      { status: 500 }
    );
  }
}