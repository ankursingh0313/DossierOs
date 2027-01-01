import { NextResponse } from 'next/server'

// Note: in-memory counter resets on serverless cold starts / redeploys.
// Swap for a persistent store (e.g. Redis / KV / Postgres) for durable totals.
let totalVisits = 0

export async function GET() {
  return NextResponse.json({ totalVisits })
}

export async function POST() {
  totalVisits += 1
  return NextResponse.json({ totalVisits })
}