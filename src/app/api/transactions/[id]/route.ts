import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { id } = await params;
  const { status } = await req.json();

  const transaction = await prisma.transaction.update({
    where: { id, userId: session.user.id },
    data: { status },
  });

  return NextResponse.json(transaction);
}
