import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { randomBytes } from "crypto";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") || "all";

  const now = new Date();
  let startDate: Date | undefined;

  if (period === "day") {
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (period === "week") {
    const day = now.getDay();
    startDate = new Date(now);
    startDate.setDate(now.getDate() - day);
    startDate.setHours(0, 0, 0, 0);
  } else if (period === "month") {
    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  const where = {
    userId: session.user.id,
    ...(startDate ? { createdAt: { gte: startDate } } : {}),
  };

  const transactions = await prisma.transaction.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  const total = transactions.reduce((sum, t) => sum + t.amount, 0);

  return NextResponse.json({ transactions, total, count: transactions.length });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { amount, description } = await req.json();

  if (!amount || amount <= 0) {
    return NextResponse.json({ error: "Valor inválido" }, { status: 400 });
  }

  const txid = randomBytes(8).toString("hex").toUpperCase();

  const transaction = await prisma.transaction.create({
    data: {
      amount: parseFloat(amount),
      description,
      txid,
      userId: session.user.id,
    },
  });

  return NextResponse.json(transaction);
}
