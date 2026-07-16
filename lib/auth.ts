import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(
  process.env.ADMIN_SESSION_SECRET ??
    "temporary-development-secret-change-this"
);

export type AdminSession = {
  adminId: number;
  username: string;
  role: string;
};

export async function createAdminToken(session: AdminSession) {
  return new SignJWT(session)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret);
}

export async function verifyAdminToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);

    return payload as unknown as AdminSession;
  } catch {
    return null;
  }
}