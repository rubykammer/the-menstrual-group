import { site } from "@/lib/site";

/**
 * Sends the newsletter welcome email through Resend (resend.com). Set
 * RESEND_API_KEY, and RESEND_FROM to an address on a domain verified in Resend,
 * e.g. "The Menstrual Group <hello@themenstrualgroup.com>". Without a key it
 * does nothing, so local signups still work.
 *
 * It never throws: a failed welcome email shouldn't undo a signup that saved.
 */
export async function sendWelcomeEmail(email: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const from =
    process.env.RESEND_FROM ?? `${site.name} <${site.contactEmail}>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        reply_to: site.contactEmail,
        subject: `Welcome to ${site.name}`,
        html: welcomeHtml(),
        text: welcomeText(),
        // Lets mail apps show their own "Unsubscribe" button.
        headers: {
          "List-Unsubscribe": `<mailto:${site.contactEmail}?subject=Unsubscribe>`,
        },
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error(
        `Welcome email failed: status ${response.status}`,
        await response.text(),
      );
    }
  } catch (error) {
    console.error("Welcome email failed:", error);
  }
}

const links = [
  {
    href: "/your-cycle",
    label: "Your cycle, phase by phase",
    text: "What each phase tends to feel like, and how to work with it.",
  },
  {
    href: "/partners",
    label: "Supporting someone",
    text: "Practical guides for partners, dads and friends.",
  },
  {
    href: "/blog",
    label: "Articles",
    text: "Clear, practical reading on cycles, health and everyday life.",
  },
];

function welcomeText() {
  return [
    `Welcome to ${site.name}!`,
    "",
    `Thanks for signing up. ${site.tagline} We'll send you clear, practical guidance on menstrual cycles: how they work, how to handle them, and how to support someone who has one.`,
    "",
    "A few good places to start:",
    ...links.map((link) => `- ${link.label}: ${site.url}${link.href}`),
    "",
    "Questions or ideas? Just reply to this email.",
    "",
    `Didn't sign up, or want to stop hearing from us? Reply with "unsubscribe" and we'll remove you.`,
  ].join("\n");
}

function welcomeHtml() {
  const items = links
    .map(
      (link) => `
        <tr><td style="padding:12px 0;border-top:1px solid #f3e3c3;">
          <a href="${site.url}${link.href}" style="color:#b83c0a;font-weight:bold;text-decoration:underline;">${link.label}</a>
          <div style="color:#57534e;margin-top:4px;">${link.text}</div>
        </td></tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#fffbeb;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fffbeb;">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;color:#292524;">
        <tr><td style="padding:32px;">
          <p style="margin:0;color:#ea580c;font-weight:bold;letter-spacing:0.04em;text-transform:uppercase;font-size:13px;">${site.name}</p>
          <h1 style="margin:8px 0 16px;font-size:26px;line-height:1.25;">Welcome, and thank you for joining us</h1>
          <p style="margin:0 0 16px;">${site.tagline} We'll send you clear, practical guidance on menstrual cycles: how they work, how to handle them, and how to support someone who has one.</p>
          <p style="margin:0 0 8px;font-weight:bold;">A few good places to start:</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}
          </table>
          <p style="margin:24px 0 0;">Questions or ideas? Just reply to this email.</p>
        </td></tr>
      </table>
      <p style="max-width:560px;margin:16px auto 0;font-family:Helvetica,Arial,sans-serif;font-size:13px;color:#57534e;">
        You're getting this because this address joined the ${site.name} newsletter at <a href="${site.url}" style="color:#57534e;">${site.url.replace(/^https?:\/\//, "")}</a>.
        Didn't sign up, or want to stop hearing from us? Reply with "unsubscribe" and we'll remove you.
      </p>
    </td></tr>
  </table>
</body>
</html>`;
}
