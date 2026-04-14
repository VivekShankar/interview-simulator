import { NextResponse } from "next/server";
import { z } from "zod";
import { extractJdFromUrl } from "@/lib/jd-extract";

export const runtime = "nodejs";
export const maxDuration = 30;

const BodySchema = z.object({ url: z.string().url() });

export async function POST(req: Request) {
  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  try {
    const text = await extractJdFromUrl(body.url);
    return NextResponse.json({ text });
  } catch (err) {
    return NextResponse.json(
      { error: "Could not fetch URL. Paste the job description text instead.", details: String(err) },
      { status: 502 }
    );
  }
}
