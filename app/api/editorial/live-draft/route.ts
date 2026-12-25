import {
  NextRequest,
  NextResponse
} from "next/server";

import {
  createEditorialDraft
} from "@/lib/editorial-live/draft";
import { requireAdminApi } from "@/lib/admin-auth";

export async function POST(
  request: NextRequest
) {
  const denied = requireAdminApi(request);
  if (denied) return denied;

  try {
    const body = await request.json();

    const clusterId =
      String(body.clusterId || "");

    if (!clusterId) {
      return NextResponse.json(
        {
          error: "clusterId requerido"
        },
        {
          status: 400
        }
      );
    }

    const draft =
      await createEditorialDraft(
        clusterId
      );

    return NextResponse.json(
      draft
    );

  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : String(error)
      },
      {
        status: 500
      }
    );
  }
}