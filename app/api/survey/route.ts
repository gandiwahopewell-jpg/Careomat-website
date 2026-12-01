import { NextRequest, NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "@/sanity/lib/client";
import { validateSurvey } from "@/lib/survey";

const sanityToken = process.env.SANITY_TOKEN;

const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: sanityToken,
});

export async function POST(req: NextRequest) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill the "website" field.
  if (body && typeof body === "object" && (body as { website?: unknown }).website) {
    return NextResponse.json({ success: true }, { status: 201 });
  }

  const result = validateSurvey(body);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Please check your answers and try again.", fields: result.errors },
      { status: 422 }
    );
  }

  if (!sanityToken) {
    console.error("[survey/POST] SANITY_TOKEN is not set.");
    return NextResponse.json(
      { error: "Server configuration error. Please try again later." },
      { status: 500 }
    );
  }

  try {
    await writeClient.create({
      _type: "surveyResponse",
      ...result.data,
      submittedAt: new Date().toISOString(),
      status: "new",
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("[survey/POST] Sanity write failed:", error);
    return NextResponse.json(
      { error: "Could not save your response. Please try again." },
      { status: 500 }
    );
  }
}
