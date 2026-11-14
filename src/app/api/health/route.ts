import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "healthy",
    uptime_seconds: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "production",
    service: "Credit Card Fraud Detection API",
    version: "1.0.0",
  });
}
