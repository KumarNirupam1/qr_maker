import { getDatabasePool } from "@/lib/db";

function getErrorCode(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return "unknown";
}

export async function GET() {
  try {
    await getDatabasePool().query("SELECT 1");
    return Response.json(
      { status: "ok", database: "connected" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Neon Postgres connectivity check failed.", {
      code: getErrorCode(error),
    });

    return Response.json(
      { status: "unavailable", database: "disconnected" },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
