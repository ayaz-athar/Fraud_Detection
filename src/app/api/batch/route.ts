import { NextRequest, NextResponse } from "next/server";
import { predictBatch, TransactionInput } from "@/lib/fraud-detector";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    let transactions: TransactionInput[] = [];
    let customThreshold: number | undefined = undefined;

    if (Array.isArray(body)) {
      transactions = body;
    } else if (body && typeof body === "object") {
      if (Array.isArray(body.transactions)) {
        transactions = body.transactions;
      }
      if (typeof body.threshold === "number") {
        customThreshold = body.threshold;
      }
    }

    if (!transactions.length) {
      return NextResponse.json(
        { error: "No transactions provided. Supply an array of transactions in body or under 'transactions' key." },
        { status: 400 }
      );
    }

    if (transactions.length > 5000) {
      return NextResponse.json(
        { error: "Batch size exceeds maximum limit of 5000 transactions per request." },
        { status: 400 }
      );
    }

    const batchResults = predictBatch(transactions, customThreshold);

    return NextResponse.json({
      success: true,
      ...batchResults,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        error: "Failed to process batch transactions.",
        details: error?.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}
