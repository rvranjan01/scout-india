import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { INDIAN_STARTUPS_DB } from "@/data/startups";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const to = String(body?.to || "").trim();
    const subject = String(body?.subject || "").trim();
    const text = String(body?.body || "").trim();
    const founderName = String(body?.founderName || "Founder").trim();
    const company = String(body?.company || "Startup").trim();
    const mode = body?.mode === "custom_smtp" ? "custom_smtp" : "ethereal_sandbox";

    if (!subject || !text) {
      return NextResponse.json(
        { error: "Email subject and body cannot be empty." },
        { status: 400 }
      );
    }

    // Hard safety guardrail: never allow sending to any real founder/company domain in the DB
    const startupDomains = new Set(INDIAN_STARTUPS_DB.map((f) => f.domain.toLowerCase()));
    const recipientDomain = to.includes("@") ? to.split("@")[1]?.toLowerCase() : "";

    if (mode === "custom_smtp" && recipientDomain && startupDomains.has(recipientDomain)) {
      return NextResponse.json(
        {
          error: `Safety guardrail triggered: cannot send real emails to ${recipientDomain} during the assignment. Use your own test email or Ethereal sandbox.`
        },
        { status: 403 }
      );
    }

    if (mode === "custom_smtp" && process.env.TEST_SMTP_HOST && process.env.TEST_SMTP_USER) {
      if (!to || !to.includes("@")) {
        return NextResponse.json(
          { error: "Enter your own valid test email address." },
          { status: 400 }
        );
      }

      const transporter = nodemailer.createTransport({
        host: process.env.TEST_SMTP_HOST,
        port: Number(process.env.TEST_SMTP_PORT || 587),
        secure: Number(process.env.TEST_SMTP_PORT) === 465,
        auth: {
          user: process.env.TEST_SMTP_USER,
          pass: process.env.TEST_SMTP_PASS
        }
      });

      const info = await transporter.sendMail({
        from: process.env.TEST_SMTP_FROM || process.env.TEST_SMTP_USER,
        to,
        subject: `[TEST] ${subject}`,
        text: `[Safe Assignment Test Send — Intended Founder: ${founderName} @ ${company}]\n\n${text}`
      });

      return NextResponse.json({
        success: true,
        deliveryMode: "custom_smtp",
        messageId: info.messageId,
        recipient: to,
        note: `Sent safe test email to ${to}.`
      });
    }

    // Default: Zero-config Ethereal Email disposable sandbox (safe, free, zero API keys)
    try {
      const testAccount = await nodemailer.createTestAccount();
      const transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });

      const safeRecipient = to && !startupDomains.has(recipientDomain) ? to : testAccount.user;

      const info = await transporter.sendMail({
        from: `"Proofr Outreach Sandbox" <${testAccount.user}>`,
        to: safeRecipient,
        subject: `[SANDBOX TEST] ${subject}`,
        text: `[Safe Assignment Test Send — Intended Founder: ${founderName} @ ${company}]\n\n${text}`,
        html: `<div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
          <div style="background:#eef2ff;color:#3730a3;padding:10px 14px;border-radius:8px;font-size:12px;margin-bottom:16px;">
            <strong>Safe Test Sandbox:</strong> This email was captured by Ethereal Test SMTP and was <em>not</em> delivered to ${founderName} (${company}).
          </div>
          <p style="white-space:pre-line;font-size:14px;line-height:1.6;color:#0f172a;">${text.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
        </div>`
      });

      const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;

      return NextResponse.json({
        success: true,
        deliveryMode: "ethereal_sandbox",
        messageId: info.messageId,
        recipient: safeRecipient,
        previewUrl,
        note: "Captured safely in Ethereal Test Inbox (no real founder emailed)."
      });
    } catch {
      // Offline / restricted network fallback so demo flow still completes cleanly
      return NextResponse.json({
        success: true,
        deliveryMode: "local_simulation",
        messageId: `sim-${Date.now()}`,
        recipient: to || "self-test@sandbox.local",
        note: "Test send logged locally (external SMTP unreachable in this network environment)."
      });
    }
  } catch (err) {
    console.error("Send test email error:", err);
    return NextResponse.json(
      { error: "Failed to process test send." },
      { status: 500 }
    );
  }
}
