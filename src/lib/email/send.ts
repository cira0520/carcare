export type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  /** Optional Reply-To (e.g. contact form submitter). */
  replyTo?: string | string[];
};

export type SendEmailResult =
  | { ok: true; id?: string; skipped?: boolean }
  | { ok: false; error: string };

/**
 * Sends email via Resend when RESEND_API_KEY is set.
 * Without a key (local/dev), logs the message and returns skipped success.
 */
export async function sendEmail(
  input: SendEmailInput,
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.EMAIL_FROM?.trim() ||
    "CarCare Digital <onboarding@resend.dev>";

  if (!apiKey) {
    // Recipients and bodies carry PII — log only non-identifying metadata.
    const recipients = Array.isArray(input.to) ? input.to.length : 1;
    console.info(
      "[email:dev]",
      JSON.stringify({
        recipients,
        subject: input.subject,
        bodyChars: input.text.length,
      }),
    );
    return { ok: true, skipped: true };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(input.to) ? input.to : [input.to],
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      return { ok: false, error: body || `HTTP ${response.status}` };
    }

    const data = (await response.json()) as { id?: string };
    return { ok: true, id: data.id };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "send_failed",
    };
  }
}
