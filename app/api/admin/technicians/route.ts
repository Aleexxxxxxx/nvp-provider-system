import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const technicians = await prisma.technician.findMany({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        fullName: true,
        username: true,
        mobileNumber: true,
        email: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      technicians,
    });
  } catch (error) {
    console.error("Technician GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load technicians.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const fullName = String(body.fullName ?? "").trim();
    const username = String(body.username ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const mobileNumber = String(body.mobileNumber ?? "").trim();
    const email = String(body.email ?? "").trim();

    if (!fullName || !username || !password || !mobileNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete all required fields.",
        },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must contain at least 8 characters.",
        },
        { status: 400 }
      );
    }

    const existingTechnician = await prisma.technician.findUnique({
      where: {
        username,
      },
    });

    if (existingTechnician) {
      return NextResponse.json(
        {
          success: false,
          message: "Username is already in use.",
        },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const technician = await prisma.technician.create({
      data: {
        fullName,
        username,
        password: hashedPassword,
        mobileNumber,
        email: email || null,
        status: "Available",
      },
      select: {
        id: true,
        fullName: true,
        username: true,
        mobileNumber: true,
        email: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Technician added successfully.",
        technician,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Technician POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to add technician.",
      },
      { status: 500 }
    );
  }
}