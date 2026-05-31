import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { pixKey: true, pixKeyType: true, merchantName: true, merchantCity: true, name: true, email: true },
  });

  return NextResponse.json(user);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { pixKey, pixKeyType, merchantName, merchantCity } = await req.json();

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: { pixKey, pixKeyType, merchantName, merchantCity },
  });

  return NextResponse.json({ success: true, user });
}
