import { NextRequest, NextResponse } from "next/server";
import { predictFraud, TransactionInput } from "@/lib/fraud-detector";
import { PRESET_TRANSACTIONS } from "@/lib/sample-data";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload. Expected a JSON transaction object." },
        { status: 400 }
      );
    }

    const { threshold, ...transactionData } = body;
    const customThreshold = typeof threshold === "number" ? threshold : undefined;

    const result = predictFraud(transactionData as TransactionInput, customThreshold);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        error: "Failed to evaluate transaction.",
        details: error?.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Provide sample prediction response for quick exploratory GET requests
  const sample = PRESET_TRANSACTIONS[0].data;
  const samplePrediction = predictFraud(sample);

  return NextResponse.json({
    status: "ok",
    endpoint: "/api/predict",
    method: "POST",
    description: "Evaluates credit card transaction features for fraud risk.",
    sample_request: sample,
    sample_response: samplePrediction,
  });
}
