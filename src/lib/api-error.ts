import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

/**
 * Turn any thrown error into a JSON response that surfaces the *real* message —
 * especially Anthropic APIError details (billing, rate-limit, invalid key, etc).
 */
export function errorResponse(fallback: string, err: unknown, defaultStatus = 500) {
  if (err instanceof Anthropic.APIError) {
    const anthropicMsg =
      // SDK shapes the body under err.error.error.message
      (err.error as { error?: { message?: string } } | undefined)?.error?.message ??
      err.message;
    return NextResponse.json(
      {
        error: anthropicMsg || fallback,
        source: "anthropic",
        status: err.status,
        type: (err.error as { error?: { type?: string } } | undefined)?.error?.type,
      },
      { status: err.status || defaultStatus }
    );
  }

  const message = err instanceof Error ? err.message : String(err);
  return NextResponse.json({ error: fallback, details: message }, { status: defaultStatus });
}
