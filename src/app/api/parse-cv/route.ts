import { NextRequest, NextResponse } from "next/server";
import { extractProfileFromText } from "@/lib/cv-parser";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const fallbackText = (formData.get("text") as string) || "";

      if (!file && !fallbackText.trim()) {
        return NextResponse.json(
          { error: "Please upload a PDF/TXT CV or paste resume text." },
          { status: 400 }
        );
      }

      if (file) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const lowerName = file.name.toLowerCase();

        let extractedText = "";
        if (lowerName.endsWith(".pdf")) {
          // Import internal lib path to bypass pdf-parse's debug file check in index.js
          const pdfParseModule = await import("pdf-parse/lib/pdf-parse.js");
          const pdfParse = pdfParseModule.default || pdfParseModule;
          const parsed = await pdfParse(buffer);
          extractedText = parsed.text || "";
        } else {
          extractedText = buffer.toString("utf-8");
        }

        if (!extractedText.trim()) {
          return NextResponse.json(
            {
              error:
                "Could not extract readable text from this file (it may be a scanned image PDF). Please paste your CV text instead."
            },
            { status: 422 }
          );
        }

        const profile = extractProfileFromText(extractedText, file.name);
        return NextResponse.json({
          profile,
          rawTextPreview: extractedText.slice(0, 800),
          method: lowerName.endsWith(".pdf") ? "pdf-parse" : "text-utf8"
        });
      }

      const profile = extractProfileFromText(fallbackText);
      return NextResponse.json({
        profile,
        rawTextPreview: fallbackText.slice(0, 800),
        method: "pasted-text"
      });
    }

    const body = await req.json();
    const text = typeof body?.text === "string" ? body.text : "";
    if (!text.trim()) {
      return NextResponse.json({ error: "No text provided." }, { status: 400 });
    }

    const profile = extractProfileFromText(text);
    return NextResponse.json({
      profile,
      rawTextPreview: text.slice(0, 800),
      method: "pasted-text"
    });
  } catch (err) {
    console.error("CV parse error:", err);
    return NextResponse.json(
      { error: "Failed to parse CV. Try pasting plain text or checking the file format." },
      { status: 500 }
    );
  }
}
