import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { email, currentPassword, newPassword } = await req.json();

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });

  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) return NextResponse.json({ error: "Senha atual incorreta" }, { status: 400 });

  if (email && email !== user.email) {
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return NextResponse.json({ error: "Este email já está em uso" }, { status: 400 });
  }

  const updateData: { email?: string; password?: string } = {};
  if (email && email !== user.email) updateData.email = email;
  if (newPassword) updateData.password = await bcrypt.hash(newPassword, 10);

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ error: "Nenhuma alteração detectada" }, { status: 400 });
  }

  await prisma.user.update({ where: { id: session.user.id }, data: updateData });
  return NextResponse.json({ success: true });
}
