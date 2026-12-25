import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";
import { createVideoJob } from "@/lib/video/pipeline";
import { requireAdminApi } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const denied = requireAdminApi(request);
  if (denied) return denied;

  const body = await request.json();
  const article = store.articles.find(a => a.id === body.articleId);
  if (!article) return NextResponse.json({ error: "Article not found" }, { status: 404 });
  const job = createVideoJob(article, body.format ?? "9:16");
  return NextResponse.json(job, { status: 201 });
}
