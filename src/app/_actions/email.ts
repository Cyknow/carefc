"use server";

import { CareersService } from "@/app/_services/careersService";

interface AttachmentItem {
  name: string;
  base64: string; // "data:application/pdf;base64,..." or raw base64 string
}

interface SendEmailParams {
  formType:
    | "OTP"
    | "WELCOME"
    // | "APPLICATION_RECEIPT"
    // | "JOB_APPLICATION"
    // | "PARTNERSHIP"
    // | "ENQUIRY"
    | "PROFILE_EMAIL_CHANGE"
    | "PROFILE_PASSWORD_CHANGE";
  senderEmail: string;
  subject: string;
  submissionData: Record<string, any>;
  attachments?: AttachmentItem[];
}

/**
 * Clean helper to strip data URI headers from base64 strings if present.
 */
function sanitizeBase64(base64Data: string): string {
  if (base64Data.includes(",")) {
    return base64Data.split(",")[1];
  }
  return base64Data;
}

export async function sendFormToInbox(params: SendEmailParams) {
  const BREVO_API_KEY = process.env.BREVO_API_KEY;
  const HR_INBOX_EMAIL = process.env.HR_INBOX_EMAIL || "mariabennet.co@gmail.com";
  const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || "ctsnlgroup@gmail.com";
  // const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@werencare.dev";

  if (!BREVO_API_KEY) {
    console.error("Brevo API key missing from process environment.");
    return { success: false, error: "Email service provider configuration error." };
  }

  // Format Base64 attachments according to Brevo REST API /v3/smtp/email specifications
  const formattedAttachments = (params.attachments || []).map((att) => ({
    name: att.name,
    content: sanitizeBase64(att.base64),
  }));

  // Template Body Format Generators
  let htmlContent = "";

  switch (params.formType) {
    case "OTP":
      htmlContent = `
        <div style="font-family: sans-serif; padding: 20px;">
          <h2>Security Verification Code</h2>
          <p>Hello <b>${params.submissionData.fullName || "User"}</b>,</p>
          <p>Your one-time passcode (OTP) for Weren Care operations access is:</p>
          <h1 style="font-family: monospace; letter-spacing: 4px; color: #1e3a8a;">${params.submissionData.generatedOtp}</h1>
          <p>This code will expire in <b>10 minutes</b>.</p>
        </div>
      `;
      break;

    case "WELCOME":
      htmlContent = `
        <div style="font-family: sans-serif; padding: 20px; line-height: 1.6;">
          <h2 style="color: #1e3a8a;">🎉 Welcome to Weren Care!</h2>
          <p>Hello <b>${params.submissionData.fullName || "User"}</b>,</p>
          <p>Thank you for creating an account with us. Your account has been successfully set up.</p>
          <p>Please make sure to keep your profile information up to date to easily get informed on valuable-successful tools and track status updates.</p>
          <br/>
          <p>Best regards,<br/><b>Weren Care HR Team</b></p>
        </div>
      `;
      break;

    // case "APPLICATION_RECEIPT":
    //   htmlContent = `
    //     <div style="font-family: sans-serif; padding: 20px; line-height: 1.6;">
    //       <h2 style="color: #1e3a8a;">✅ Job Application Received</h2>
    //       <p>Hello <b>${params.submissionData.fullName || "Applicant"}</b>,</p>
    //       <p>We have successfully received your application for the position of <b>${params.submissionData.position || "advertised role"}</b>.</p>
    //       <p>Our team is currently reviewing your resume and credentials. If your background matches our needs, we will reach out to schedule an interview.</p>
    //       <br/>
    //       <p>Warm regards,<br/><b>Weren Care HR Team</b></p>
    //     </div>
    //   `;
    //   break;

    // case "JOB_APPLICATION":
    //   htmlContent = `
    //     <div style="font-family: sans-serif; padding: 20px;">
    //       <h2>New Job Application Submission</h2>
    //       <p><b>Applicant Name:</b> ${params.submissionData.fullName}</p>
    //       <p><b>Applicant Email:</b> ${params.senderEmail}</p>
    //       <p><b>Target Position:</b> ${params.submissionData.position}</p>
    //       <p><b>Phone:</b> ${params.submissionData.phone || "N/A"}</p>
    //       <p><b>LinkedIn/Portfolio:</b> ${params.submissionData.linkedinUrl || "N/A"}</p>
    //       <p><b>Cover Statement:</b></p>
    //       <blockquote style="background: #f3f4f6; padding: 10px; border-left: 4px solid #1e3a8a;">
    //         ${params.submissionData.message || params.submissionData.coverLetter || "N/A"}
    //       </blockquote>
    //     </div>
    //   `;
    //   break;

    // case "PARTNERSHIP":
    //   htmlContent = `
    //     <div style="font-family: sans-serif; padding: 20px;">
    //       <h2>New Partnership Proposal</h2>
    //       <p><b>Partner Contact:</b> ${params.submissionData.fullName || params.senderEmail}</p>
    //       <p><b>Details:</b> ${JSON.stringify(params.submissionData, null, 2)}</p>
    //     </div>
    //   `;
    //   break;

    // case "ENQUIRY":
    //   htmlContent = `
    //     <div style="font-family: sans-serif; padding: 20px;">
    //       <h2>General Platform Enquiry / User Profile Data</h2>
    //       <p><b>Sender Email:</b> ${params.senderEmail}</p>
    //       <p><b>Content:</b></p>
    //       <div style="background: #f3f4f6; padding: 12px; border-radius: 8px;">
    //         ${params.submissionData.message || JSON.stringify(params.submissionData, null, 2)}
    //       </div>
    //     </div>
    //   `;
    //   break;

    case "PROFILE_EMAIL_CHANGE":
      htmlContent = `
        <div style="font-family: sans-serif; padding: 20px;">
          <h2>Security Alert: Profile Email Change Requested</h2>
          <p>User account <b>${params.senderEmail}</b> initiated an email address change request.</p>
        </div>
      `;
      break;

    case "PROFILE_PASSWORD_CHANGE":
      htmlContent = `
        <div style="font-family: sans-serif; padding: 20px;">
          <h2>Security Alert: Profile Password Updated</h2>
          <p>User account <b>${params.senderEmail}</b> updated their account password token.</p>
        </div>
      `;
      break;
  }

  // 1. Determine Correct Primary Recipient
  const isUserDestination =
    params.formType === "OTP" ||
    params.formType === "WELCOME";
    // params.formType === "APPLICATION_RECEIPT" ||
    // params.formType === "JOB_APPLICATION" ||
    // params.formType === "PARTNERSHIP" ||
    // params.formType === "ENQUIRY" ||
    // params.formType === "PROFILE_EMAIL_CHANGE" ||
    // params.formType === "PROFILE_PASSWORD_CHANGE";

  const recipientEmail = isUserDestination ? params.senderEmail : HR_INBOX_EMAIL;

  const payload: Record<string, any> = {
    sender: { name: "Weren Care Security Hub", email: SUPPORT_EMAIL },
    to: [{ email: recipientEmail }],
    subject: params.subject,
    htmlContent,
  };

  // 2. Add Attachments if present
  if (formattedAttachments.length > 0) {
    payload.attachment = formattedAttachments;
  }

  // 3. Mirror Copy / BCC to Admin Node for OTPs and Security events
  if (params.formType === "OTP" || params.formType.startsWith("PROFILE_")) {
    payload.bcc = [{ email: SUPPORT_EMAIL }];
  }

  // 4. Asynchronous dispatch via Promise.allSettled
  try {
    const dispatchPromise = fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": BREVO_API_KEY,
      },
      body: JSON.stringify(payload),
    });

    const [result] = await Promise.allSettled([dispatchPromise]);

    if (result.status === "rejected") {
      console.error("Brevo dispatch pipeline failed:", result.reason);
      return { success: false, error: "Network dispatch error with mailing node." };
    }

    const response = result.value;
    if (!response.ok) {
      const errorData = await response.json();
      console.error("Brevo REST API error response:", errorData);
      return { success: false, error: errorData.message || "Failed to route Brevo email transmission." };
    }

    return { success: true };
  } catch (err: any) {
    console.error("Unhandled error sending Brevo email:", err);
    return { success: false, error: err.message || "Execution exception during mail dispatch." };
  }
}



// "use server";

// import { CareersService } from "@/app/_services/careersService";

// interface AttachmentItem {
//   name: string;
//   base64: string; // "data:application/pdf;base64,..." or raw base64 string
// }

// interface SendEmailParams {
//   formType:
//     | "OTP"
//     | "JOB_APPLICATION"
//     | "PARTNERSHIP"
//     | "ENQUIRY"
//     | "PROFILE_EMAIL_CHANGE"
//     | "PROFILE_PASSWORD_CHANGE";
//   senderEmail: string;
//   subject: string;
//   submissionData: Record<string, any>;
//   attachments?: AttachmentItem[];
// }

// /**
//  * Clean helper to strip data URI headers from base64 strings if present.
//  */
// function sanitizeBase64(base64Data: string): string {
//   if (base64Data.includes(",")) {
//     return base64Data.split(",")[1];
//   }
//   return base64Data;
// }

// export async function sendFormToInbox(params: SendEmailParams) {
//   const BREVO_API_KEY = process.env.BREVO_API_KEY;
//   const HR_INBOX_EMAIL = process.env.HR_INBOX_EMAIL || "mariabennet.co@gmail.com";
//   // const HR_INBOX_EMAIL = process.env.HR_INBOX_EMAIL || "hr@werencare.dev";
//   const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || "ctsnlgroup@gmail.com";
//   // const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@werencare.dev";

//   if (!BREVO_API_KEY) {
//     console.error("Brevo API key missing from process environment.");
//     return { success: false, error: "Email service provider configuration error." };
//   }

//   // Format Base64 attachments according to Brevo REST API /v3/smtp/email specifications
//   const formattedAttachments = (params.attachments || []).map((att) => ({
//     name: att.name,
//     content: sanitizeBase64(att.base64),
//   }));

//   // Template Body Format Generators
//   let htmlContent = "";

//   switch (params.formType) {
//     case "OTP":
//       htmlContent = `
//         <div style="font-family: sans-serif; padding: 20px;">
//           <h2>Security Verification Code</h2>
//           <p>Hello <b>${params.submissionData.fullName || "User"}</b>,</p>
//           <p>Your one-time passcode (OTP) for Weren Care operations access is:</p>
//           <h1 style="font-family: monospace; letter-spacing: 4px; color: #1e3a8a;">${params.submissionData.generatedOtp}</h1>
//           <p>This code will expire in <b>10 minutes</b>.</p>
//         </div>
//       `;
//       break;

//     case "JOB_APPLICATION":
//       htmlContent = `
//         <div style="font-family: sans-serif; padding: 20px;">
//           <h2>New Job Application Submission</h2>
//           <p><b>Applicant Name:</b> ${params.submissionData.fullName}</p>
//           <p><b>Applicant Email:</b> ${params.senderEmail}</p>
//           <p><b>Target Position:</b> ${params.submissionData.position}</p>
//           <p><b>Cover Statement:</b></p>
//           <blockquote style="background: #f3f4f6; padding: 10px; border-left: 4px solid #1e3a8a;">
//             ${params.submissionData.message}
//           </blockquote>
//         </div>
//       `;
//       break;

//     case "PARTNERSHIP":
//       htmlContent = `
//         <div style="font-family: sans-serif; padding: 20px;">
//           <h2>New Partnership Proposal</h2>
//           <p><b>Partner Contact:</b> ${params.submissionData.fullName || params.senderEmail}</p>
//           <p><b>Details:</b> ${JSON.stringify(params.submissionData, null, 2)}</p>
//         </div>
//       `;
//       break;

//     case "ENQUIRY":
//       htmlContent = `
//         <div style="font-family: sans-serif; padding: 20px;">
//           <h2>General Platform Enquiry</h2>
//           <p><b>Sender Email:</b> ${params.senderEmail}</p>
//           <p><b>Message Content:</b> ${params.submissionData.message || JSON.stringify(params.submissionData)}</p>
//         </div>
//       `;
//       break;

//     case "PROFILE_EMAIL_CHANGE":
//       htmlContent = `
//         <div style="font-family: sans-serif; padding: 20px;">
//           <h2>Security Alert: Profile Email Change Requested</h2>
//           <p>User account <b>${params.senderEmail}</b> initiated an email address change request.</p>
//         </div>
//       `;
//       break;

//     case "PROFILE_PASSWORD_CHANGE":
//       htmlContent = `
//         <div style="font-family: sans-serif; padding: 20px;">
//           <h2>Security Alert: Profile Password Updated</h2>
//           <p>User account <b>${params.senderEmail}</b> updated their account password token.</p>
//         </div>
//       `;
//       break;
//   }

//   // 1. Prepare Primary Dispatch Envelope
//   const recipientEmail =
//     params.formType === "OTP" ||
//     params.formType === "PROFILE_EMAIL_CHANGE" ||
//     params.formType === "PROFILE_PASSWORD_CHANGE"
//       ? params.senderEmail
//       : HR_INBOX_EMAIL;

//   const payload: Record<string, any> = {
//     sender: { name: "Weren Care Security Hub", email: SUPPORT_EMAIL },
//     to: [{ email: recipientEmail }],
//     subject: params.subject,
//     htmlContent,
//   };

//   // 2. Add Attachments if existing
//   if (formattedAttachments.length > 0) {
//     payload.attachment = formattedAttachments;
//   }

//   // 3. Mirror Copy / BCC to Admin Node for OTPs and Security events
//   if (params.formType === "OTP" || params.formType.startsWith("PROFILE_")) {
//     payload.bcc = [{ email: SUPPORT_EMAIL }];
//   }

//   // 4. Non-blocking asynchronous dispatch via Promise.allSettled
//   try {
//     const dispatchPromise = fetch("https://api.brevo.com/v3/smtp/email", {
//       method: "POST",
//       headers: {
//         accept: "application/json",
//         "content-type": "application/json",
//         "api-key": BREVO_API_KEY,
//       },
//       body: JSON.stringify(payload),
//     });

//     const [result] = await Promise.allSettled([dispatchPromise]);

//     if (result.status === "rejected") {
//       console.error("Brevo dispatch pipeline failed:", result.reason);
//       return { success: false, error: "Network dispatch error with mailing node." };
//     }

//     const response = result.value;
//     if (!response.ok) {
//       const errorData = await response.json();
//       console.error("Brevo REST API error response:", errorData);
//       return { success: false, error: errorData.message || "Failed to route Brevo email transmission." };
//     }

//     return { success: true };
//   } catch (err: any) {
//     console.error("Unhandled error sending Brevo email:", err);
//     return { success: false, error: err.message || "Execution exception during mail dispatch." };
//   }
// }


// "use server";

// const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
// const BREVO_API_KEY = process.env.BREVO_API_KEY || "";
// const ADMIN_INBOX = process.env.ADMIN_EMAIL || "admin@werencare.org";
// const PARTNERSHIPS_INBOX = process.env.PARTNERSHIPS_EMAIL || "partnerships@werencare.org";
// const SUPPORT_INBOX = process.env.SUPPORT_EMAIL || "support@werencare.org";

// export interface EmailAttachment {
//   name: string;
//   base64: string; // Base64 encoded string or Data URI
// }

// export type EmailFormType =
//   | "OTP"
//   | "JOB_APPLICATION"
//   | "PARTNERSHIP"
//   | "ENQUIRY"
//   | "PROFILE_EMAIL_CHANGE"
//   | "PROFILE_PASSWORD_CHANGE";

// export interface SendFormPayload {
//   formType: EmailFormType;
//   senderEmail: string;
//   subject?: string;
//   submissionData: Record<string, any>;
//   attachments?: EmailAttachment[];
// }

// /**
//  * Shared Base Layout wrapper for clean responsive presentation across email clients
//  */
// function wrapEmailTemplate(content: string, headerBadge: string, badgeBgColor: string): string {
//   return `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="utf-8">
//         <meta name="viewport" content="width=device-width, initial-scale=1.0">
//       </head>
//       <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
//         <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
//           <!-- Header Banner -->
//           <tr>
//             <td style="padding: 24px 32px; background-color: #0f172a; text-align: space-between;">
//               <table width="100%" border="0" cellpadding="0" cellspacing="0">
//                 <tr>
//                   <td style="font-size: 20px; font-weight: 800; color: #ffffff; letter-spacing: 0.5px;">
//                     WEREN <span style="color: #38bdf8; font-weight: 400;">CARE</span>
//                   </td>
//                   <td style="text-align: right;">
//                     <span style="background-color: ${badgeBgColor}; color: #ffffff; padding: 6px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">
//                       ${headerBadge}
//                     </span>
//                   </td>
//                 </tr>
//               </table>
//             </td>
//           </tr>
//           <!-- Body Content -->
//           <tr>
//             <td style="padding: 32px;">
//               ${content}
//             </td>
//           </tr>
//           <!-- Footer -->
//           <tr>
//             <td style="padding: 20px 32px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #64748b;">
//               <p style="margin: 0 0 6px 0;">This is an automated system dispatch from Weren Care Platform.</p>
//               <p style="margin: 0;">&copy; ${new Date().getFullYear()} Weren Care. All rights reserved.</p>
//             </td>
//           </tr>
//         </table>
//       </body>
//     </html>
//   `;
// }

// /**
//  * Helper function to send email via Brevo API v3
//  */
// async function sendBrevoEmail(payload: {
//   sender: { name: string; email: string };
//   to: { email: string; name?: string }[];
//   replyTo?: { email: string; name?: string };
//   subject: string;
//   htmlContent: string;
//   attachment?: { name: string; content: string }[];
// }) {
//   const response = await fetch(BREVO_API_URL, {
//     method: "POST",
//     headers: {
//       accept: "application/json",
//       "content-type": "application/json",
//       "api-key": BREVO_API_KEY,
//     },
//     body: JSON.stringify(payload),
//   });

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Failed to dispatch email via Brevo");
//   }

//   return data;
// }

// export async function sendFormToInbox(payload: SendFormPayload) {
//   try {
//     const { formType, senderEmail, subject, submissionData, attachments } = payload;

//     const formattedAttachments = (attachments || []).map((att) => ({
//       name: att.name,
//       content: att.base64.includes("base64,") ? att.base64.split("base64,")[1] : att.base64,
//     }));

//     switch (formType) {
//       // =========================================================================
//       // 1. IDENTITY VERIFICATION (OTP) - [Theme: Slate & Amber Security]
//       // =========================================================================
//       case "OTP": {
//         const bodyContent = `
//           <h2 style="margin: 0 0 12px 0; color: #0f172a; font-size: 22px;">Security Verification Code</h2>
//           <p style="color: #475569; font-size: 15px; margin-bottom: 24px;">Hello <b>${submissionData.fullName || "User"}</b>,</p>
//           <p style="color: #475569; font-size: 14px; margin-bottom: 16px;">Please use the following 6-digit one-time code to complete your authorization request:</p>
          
//           <div style="background-color: #fffbebfb; border: 2px dashed #f59e0b; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
//             <span style="font-family: monospace; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #b45309;">
//               ${submissionData.generatedOtp}
//             </span>
//           </div>

//           <p style="font-size: 13px; color: #94a3b8; margin-top: 24px; text-align: center;">
//             This code is single-use and valid for 10 minutes. If you did not trigger this request, please change your credentials immediately.
//           </p>
//         `;

//         await sendBrevoEmail({
//           sender: { name: "Weren Security Desk", email: "security@werencare.org" },
//           to: [{ email: senderEmail, name: submissionData.fullName }],
//           subject: subject || "🔒 Security Authorization Code",
//           htmlContent: wrapEmailTemplate(bodyContent, "SECURITY VERIFICATION", "#d97706"),
//         });
//         return { success: true };
//       }

//       // =========================================================================
//       // 2. JOB APPLICATION - [Theme: Royal Blue Professional Careers]
//       // =========================================================================
//       case "JOB_APPLICATION": {
//         // Admin Notification Email
//         const adminBody = `
//           <h2 style="margin: 0 0 16px 0; color: #1e3a8a; font-size: 20px;">New Candidate Application Dossier</h2>
          
//           <table width="100%" cellpadding="10" cellspacing="0" style="background-color: #eff6ff; border-radius: 8px; margin-bottom: 24px; border: 1px solid #bfdbfe;">
//             <tr><td width="30%" style="color: #1e40af; font-weight: bold; font-size: 13px;">Applicant Name:</td><td style="color: #1e293b; font-size: 14px;">${submissionData.fullName}</td></tr>
//             <tr><td style="color: #1e40af; font-weight: bold; font-size: 13px;">Email Address:</td><td style="color: #1e293b; font-size: 14px;">${submissionData.email}</td></tr>
//             <tr><td style="color: #1e40af; font-weight: bold; font-size: 13px;">Target Role:</td><td style="color: #1e293b; font-size: 14px; font-weight: bold;">${submissionData.position}</td></tr>
//           </table>

//           <h3 style="color: #1e3a8a; font-size: 15px; margin: 0 0 8px 0;">Cover Letter / Personal Statement:</h3>
//           <div style="background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 16px; border-radius: 4px; color: #334155; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
//             ${submissionData.message}
//           </div>

//           ${formattedAttachments.length ? `
//             <div style="background-color: #f1f5f9; padding: 12px 16px; border-radius: 6px; font-size: 13px; color: #475569;">
//               <b>📎 Attached Documents (${formattedAttachments.length}):</b> ${formattedAttachments.map(a => a.name).join(", ")}
//             </div>
//           ` : ""}
//         `;

//         await sendBrevoEmail({
//           sender: { name: "Weren Application Portal", email: "careers@werencare.org" },
//           to: [{ email: ADMIN_INBOX, name: "HR Desk" }],
//           replyTo: { email: senderEmail, name: submissionData.fullName },
//           subject: subject || `Job Application: ${submissionData.position} - ${submissionData.fullName}`,
//           htmlContent: wrapEmailTemplate(adminBody, "CAREERS DOSSIER", "#2563eb"),
//           attachment: formattedAttachments,
//         });

//         // Candidate Auto-Responder
//         const applicantBody = `
//           <h2 style="margin: 0 0 12px 0; color: #1e3a8a; font-size: 20px;">Application Received</h2>
//           <p style="color: #475569; font-size: 14px;">Dear <b>${submissionData.fullName}</b>,</p>
//           <p style="color: #475569; font-size: 14px; line-height: 1.6;">
//             Thank you for applying for the <b>${submissionData.position}</b> role at Weren Care. We have logged your application dossier in our recruitment system.
//           </p>
//           <div style="background-color: #eff6ff; border-radius: 8px; padding: 16px; margin: 20px 0; border: 1px solid #bfdbfe; color: #1e40af; font-size: 13px;">
//             📌 <b>Next Steps:</b> Our Talent Acquisition team will evaluate your qualifications against the position requirements. If shortlisted, a recruiter will reach out directly.
//           </div>
//           <p style="color: #475569; font-size: 14px;">Best regards,<br/><b>Weren Care Talent Team</b></p>
//         `;

//         await sendBrevoEmail({
//           sender: { name: "Weren Talent Acquisition", email: "careers@werencare.org" },
//           to: [{ email: senderEmail, name: submissionData.fullName }],
//           subject: `Application Confirmation: ${submissionData.position}`,
//           htmlContent: wrapEmailTemplate(applicantBody, "APPLICATION CONFIRMED", "#2563eb"),
//         });

//         return { success: true };
//       }

//       // =========================================================================
//       // 3. PARTNERSHIP - [Theme: Teal & Emerald Executive]
//       // =========================================================================
//       case "PARTNERSHIP": {
//         const adminBody = `
//           <h2 style="margin: 0 0 16px 0; color: #0d9488; font-size: 20px;">Incoming Strategic Partnership Inquiry</h2>
          
//           <table width="100%" cellpadding="10" cellspacing="0" style="background-color: #f0fdf4; border-radius: 8px; margin-bottom: 24px; border: 1px solid #bbf7d0;">
//             <tr><td width="35%" style="color: #166534; font-weight: bold; font-size: 13px;">Organization Name:</td><td style="color: #1e293b; font-size: 14px; font-weight: bold;">${submissionData.organizationName || "N/A"}</td></tr>
//             <tr><td style="color: #166534; font-weight: bold; font-size: 13px;">Contact Person:</td><td style="color: #1e293b; font-size: 14px;">${submissionData.fullName}</td></tr>
//             <tr><td style="color: #166534; font-weight: bold; font-size: 13px;">Email Address:</td><td style="color: #1e293b; font-size: 14px;">${submissionData.email}</td></tr>
//             <tr><td style="color: #166534; font-weight: bold; font-size: 13px;">Collaboration Category:</td><td style="color: #1e293b; font-size: 14px;">${submissionData.partnershipType || "General Corporate"}</td></tr>
//           </table>

//           <h3 style="color: #0d9488; font-size: 15px; margin: 0 0 8px 0;">Proposal Overview:</h3>
//           <div style="background-color: #f8fafc; border-left: 4px solid #14b8a6; padding: 16px; border-radius: 4px; color: #334155; font-size: 14px; line-height: 1.6;">
//             ${submissionData.message}
//           </div>
//         `;

//         await sendBrevoEmail({
//           sender: { name: "Weren Partnerships Desk", email: "partnerships@werencare.org" },
//           to: [{ email: PARTNERSHIPS_INBOX, name: "Partnerships Office" }],
//           replyTo: { email: senderEmail, name: submissionData.fullName },
//           subject: subject || `Partnership Proposal: ${submissionData.organizationName || submissionData.fullName}`,
//           htmlContent: wrapEmailTemplate(adminBody, "PARTNERSHIP INQUIRY", "#0d9488"),
//           attachment: formattedAttachments,
//         });

//         const partnerBody = `
//           <h2 style="margin: 0 0 12px 0; color: #0d9488; font-size: 20px;">Thank You for Your Interest in Collaborating</h2>
//           <p style="color: #475569; font-size: 14px;">Dear <b>${submissionData.fullName}</b>,</p>
//           <p style="color: #475569; font-size: 14px; line-height: 1.6;">
//             We have received your proposal regarding collaboration between <b>${submissionData.organizationName || "your organization"}</b> and Weren Care.
//           </p>
//           <div style="background-color: #ccfbf1; border-radius: 8px; padding: 16px; margin: 20px 0; border: 1px solid #99f6e4; color: #0f766e; font-size: 13px;">
//             🤝 Our Strategic Partnerships team will review your parameters and reach back out within 2 business days.
//           </div>
//           <p style="color: #475569; font-size: 14px;">Warm regards,<br/><b>Strategic Partnerships Office</b></p>
//         `;

//         await sendBrevoEmail({
//           sender: { name: "Weren Strategic Partnerships", email: "partnerships@werencare.org" },
//           to: [{ email: senderEmail, name: submissionData.fullName }],
//           subject: "Receipt of Partnership Proposal",
//           htmlContent: wrapEmailTemplate(partnerBody, "PARTNERSHIP ACKNOWLEDGMENT", "#0d9488"),
//         });

//         return { success: true };
//       }

//       // =========================================================================
//       // 4. GENERAL ENQUIRY - [Theme: Indigo & Violet Support Desk]
//       // =========================================================================
//       case "ENQUIRY": {
//         const adminBody = `
//           <h2 style="margin: 0 0 16px 0; color: #4f46e5; font-size: 20px;">New General Enquiry Received</h2>
          
//           <table width="100%" cellpadding="8" cellspacing="0" style="background-color: #f5f3ff; border-radius: 8px; margin-bottom: 20px; border: 1px solid #ddd6fe;">
//             <tr><td width="30%" style="color: #4338ca; font-weight: bold; font-size: 13px;">Sender:</td><td style="color: #1e293b; font-size: 14px;">${submissionData.fullName} (${submissionData.email})</td></tr>
//             <tr><td style="color: #4338ca; font-weight: bold; font-size: 13px;">Category:</td><td style="color: #1e293b; font-size: 14px; font-weight: bold;">${submissionData.category || "General Inquiry"}</td></tr>
//           </table>

//           <div style="background-color: #f8fafc; border-left: 4px solid #6366f1; padding: 16px; border-radius: 4px; color: #334155; font-size: 14px; line-height: 1.6;">
//             ${submissionData.message}
//           </div>
//         `;

//         await sendBrevoEmail({
//           sender: { name: "Weren Support Desk", email: "support@werencare.org" },
//           to: [{ email: SUPPORT_INBOX, name: "Support Team" }],
//           replyTo: { email: senderEmail, name: submissionData.fullName },
//           subject: subject || `Enquiry: ${submissionData.category || "General Question"}`,
//           htmlContent: wrapEmailTemplate(adminBody, "HELPDESK TICKETING", "#6366f1"),
//         });

//         const userBody = `
//           <h2 style="margin: 0 0 12px 0; color: #4f46e5; font-size: 20px;">We've Received Your Enquiry</h2>
//           <p style="color: #475569; font-size: 14px;">Hello <b>${submissionData.fullName}</b>,</p>
//           <p style="color: #475569; font-size: 14px; line-height: 1.6;">
//             Thank you for reaching out to Weren Care. A support representative is working on your inquiry regarding: <b>${submissionData.category || "General Support"}</b>.
//           </p>
//           <p style="color: #475569; font-size: 14px; line-height: 1.6;">Our average response window is within 24 hours.</p>
//           <p style="color: #475569; font-size: 14px; margin-top: 20px;">Best regards,<br/><b>Weren Care Customer Support</b></p>
//         `;

//         await sendBrevoEmail({
//           sender: { name: "Weren Support Desk", email: "support@werencare.org" },
//           to: [{ email: senderEmail, name: submissionData.fullName }],
//           subject: "Enquiry Acknowledgment",
//           htmlContent: wrapEmailTemplate(userBody, "SUPPORT ACKNOWLEDGMENT", "#6366f1"),
//         });

//         return { success: true };
//       }

//       // =========================================================================
//       // 5. PROFILE EMAIL CHANGE - [Theme: Cobalt Blue Account Update]
//       // =========================================================================
//       case "PROFILE_EMAIL_CHANGE": {
//         const changeNotice = `
//           <h2 style="margin: 0 0 12px 0; color: #2563eb; font-size: 20px;">Primary Email Address Updated</h2>
//           <p style="color: #475569; font-size: 14px;">Hello <b>${submissionData.fullName || "User"}</b>,</p>
//           <p style="color: #475569; font-size: 14px; line-height: 1.6;">
//             This email confirms that the primary contact address associated with your Weren Care account was recently updated.
//           </p>
          
//           <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px; margin: 20px 0; font-size: 13px;">
//             <p style="margin: 0 0 6px 0; color: #1e40af;"><b>New Account Email:</b> ${submissionData.newEmail}</p>
//             <p style="margin: 0; color: #1e40af;"><b>Timestamp:</b> ${new Date().toUTCString()}</p>
//           </div>

//           <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 12px; margin-top: 24px; color: #991b1b; font-size: 12px;">
//             🚨 <b>Did you not authorize this change?</b> Contact our security team immediately at <a href="mailto:security@werencare.org" style="color: #dc2626; font-weight: bold;">security@werencare.org</a>.
//           </div>
//         `;

//         // Dispatch to original email
//         await sendBrevoEmail({
//           sender: { name: "Weren Account Services", email: "security@werencare.org" },
//           to: [{ email: senderEmail, name: submissionData.fullName }],
//           subject: "Security Notice: Your Account Email Was Updated",
//           htmlContent: wrapEmailTemplate(changeNotice, "ACCOUNT MODIFICATION", "#2563eb"),
//         });

//         // Also dispatch notice to the newly updated email
//         if (submissionData.newEmail && submissionData.newEmail !== senderEmail) {
//           await sendBrevoEmail({
//             sender: { name: "Weren Account Services", email: "security@werencare.org" },
//             to: [{ email: submissionData.newEmail, name: submissionData.fullName }],
//             subject: "Primary Email Linked to Weren Account",
//             htmlContent: wrapEmailTemplate(changeNotice, "ACCOUNT MODIFICATION", "#2563eb"),
//           });
//         }

//         return { success: true };
//       }

//       // =========================================================================
//       // 6. PROFILE PASSWORD CHANGE - [Theme: Crimson Critical Security Alert]
//       // =========================================================================
//       case "PROFILE_PASSWORD_CHANGE": {
//         const passwordNotice = `
//           <h2 style="margin: 0 0 12px 0; color: #dc2626; font-size: 20px;">Password Changed Successfully</h2>
//           <p style="color: #475569; font-size: 14px;">Hello <b>${submissionData.fullName || "User"}</b>,</p>
//           <p style="color: #475569; font-size: 14px; line-height: 1.6;">
//             The password for your account (<b>${senderEmail}</b>) was successfully updated.
//           </p>

//           <table width="100%" cellpadding="8" cellspacing="0" style="background-color: #fef2f2; border-radius: 6px; margin: 16px 0; border: 1px solid #fecaca; font-size: 13px;">
//             <tr><td style="color: #991b1b;"><b>Status:</b> Success</td></tr>
//             <tr><td style="color: #991b1b;"><b>Date & Time:</b> ${new Date().toUTCString()}</td></tr>
//           </table>

//           <p style="color: #991b1b; font-size: 13px; font-weight: bold; margin-top: 20px;">
//             If you did not perform this action, your account may be compromised. Please reset your password immediately or reach out to our emergency support desk.
//           </p>
//         `;

//         await sendBrevoEmail({
//           sender: { name: "Weren Security Alert", email: "security@werencare.org" },
//           to: [{ email: senderEmail, name: submissionData.fullName }],
//           subject: "🔒 Security Alert: Account Password Changed",
//           htmlContent: wrapEmailTemplate(passwordNotice, "PASSWORD UPDATED", "#dc2626"),
//         });

//         return { success: true };
//       }

//       default:
//         return { success: false, error: "Unsupported form submission type." };
//     }
//   } catch (err: any) {
//     console.error("Brevo Email Action Error:", err);
//     return { success: false, error: err?.message || "Failed to dispatch transactional email." };
//   }
// }



// "use server";

// const adminInbox = process.env.MY_PERSONAL_EMAIL || "ctsnlgroup@gmail.com";

// interface FormPayload {
//   formType: "OTP" | "PARTNERSHIP" | "JOB_APPLICATION" | "ENQUIRY" | "PROFILE_EMAIL_CHANGE" | "PROFILE_PASSWORD_CHANGE";
//   senderEmail: string;
//   subject: string;
//   submissionData: Record<string, any>;
// }

// export async function sendFormToInbox(payload: FormPayload) {
//   try {
//     const apiKey = process.env.BREVO_API_KEY;

//     if (!apiKey) {
//       console.error("❌ CRITICAL: Brevo API execution halted. BREVO_API_KEY is missing from environment variables.");
//       return { 
//         success: false, 
//         error: "Internal communications subsystem offline. Configuration key missing." 
//       };
//     }

//     const { formType, senderEmail, subject, submissionData } = payload;
    
//     // Support fallback structures to ensure dynamic scripts never fail silently
//     const userName = submissionData.fullName || submissionData.name || 'there';
//     const targetPosition = submissionData.position || 'Active Operational Track';

//     // 1. Build the Admin Notification Email Template (Dark Minimalist style)
//     let adminHtml = `
//       <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 40px 20px; background-color: #0b0c10; color: #f5f5f7; text-align: left;">
//         <div style="max-width: 550px; margin: 0 auto; background-color: #121214; border-radius: 16px; padding: 32px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
//           <h2 style="color: #00FF66; font-size: 20px; font-weight: 700; text-transform: uppercase; margin-bottom: 4px;">[System Alert]: ${formType}</h2>
//           <p style="font-size: 12px; color: #86868b; margin-top:0; margin-bottom:24px; font-family: monospace;">Weren Care Serverless Routing Pipeline</p>
//           <p style="font-size: 15px; line-height: 1.6;"><strong>Primary Actor/Sender:</strong> ${senderEmail || "N/A"}</p>
//           <hr style="border:0; border-top: 1px solid #232326; margin:24px 0;" />
//           <h3 style="font-size: 16px; color: #f5f5f7;">Submitted Payload Parameters:</h3>
//           <ul style="padding-left: 20px; line-height: 1.8; font-size: 14px; color: #d2d2d7;">
//     `;
    
//     for (const [key, value] of Object.entries(submissionData)) {
//       const displayValue = typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value);
//       adminHtml += `<li><strong>${key}:</strong> ${displayValue}</li>`;
//     }
//     adminHtml += `</ul></div></div>`;

//     // 2. Build the User's Premium Dark Theme Template
//     let dynamicContent = "";

//     if (formType === "OTP") {
//       dynamicContent = `
//         <h1 style="color: #ffffff; font-size: 28px; font-weight: 700; margin-bottom: 24px; letter-spacing: -0.5px;">Hi ${userName}, 👋</h1>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 20px;">We're so glad you're here! You're on your way to making the world a better place with Weren Care.</p>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 32px;">Once you verify your account using the unique operational token below, it should be smooth sailing from there.</p>
        
//         <div style="background-color: #1e1e22; border: 1px solid #2e2e33; padding: 24px; text-align: center; border-radius: 12px; margin-bottom: 32px;">
//           <span style="font-family: 'Courier New', monospace; font-size: 38px; font-weight: 800; letter-spacing: 6px; color: #00FF66;">${submissionData.generatedOtp || "N/A"}</span>
//         </div>
        
//         <div style="text-align: center; margin-bottom: 32px;">
//           <a href="#" style="background-color: #00FF66; color: #0b0c10; font-weight: 600; text-decoration: none; padding: 14px 40px; font-size: 15px; border-radius: 8px; display: inline-block; width: 85%;">Verify Account</a>
//         </div>
//       `;
//     } else if (formType === "JOB_APPLICATION") {
//       dynamicContent = `
//         <h1 style="color: #ffffff; font-size: 28px; font-weight: 700; margin-bottom: 24px;">Hi ${userName}, 💼</h1>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 20px;">Your registration package for the <strong>${targetPosition}</strong> career track position has entered our evaluations pipeline node.</p>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 32px;">Our placement review board scans incoming portfolios weekly. If everything matches your profile, a team representative will lock in a call time with you.</p>
//       `;
//     } else if (formType === "PARTNERSHIP") {
//       dynamicContent = `
//         <h1 style="color: #ffffff; font-size: 28px; font-weight: 700; margin-bottom: 24px;">Greetings, 🤝</h1>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 20px;">Thank you for submitting your alliance credentials to explore strategic deployment models with Weren Care.</p>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 32px;">We have successfully logged your organization profile (<strong>${submissionData.orgName || "Enterprise Node"}</strong>) under our review framework.</p>
//       `;
//     } else if (formType === "ENQUIRY") {
//       dynamicContent = `
//         <h1 style="color: #ffffff; font-size: 28px; font-weight: 700; margin-bottom: 24px;">Hi ${userName}, 💬</h1>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 20px;">Thank you for reaching out to Weren Care. This message confirms that your inquiry regarding <strong>"${submissionData.subjectField || 'General Support'}"</strong> has been securely logged.</p>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 32px;">Our operations team will respond to your queries directly within 24 business hours.</p>
//       `;
//     }

//     // Full Premium Layout Wrapper Assembly
//     let userHtml = `
//       <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0c10; padding: 40px 20px; color: #e4e4e7; text-align: left;">
//         <div style="max-width: 550px; margin: 0 auto; background-color: #121214; border-radius: 16px; padding: 40px 32px; box-shadow: 0 4px 24px rgba(0,0,0,0.4);">
          
//           <div style="margin-bottom: 40px;">
//             <span style="font-size: 28px; color: #00FF66; font-weight: bold;">☺</span>
//           </div>

//           ${dynamicContent}

//           <p style="font-size: 15px; color: #a1a1aa; margin-top: 24px; margin-bottom: 0;">Thank you,</p>
//           <p style="font-size: 15px; font-weight: 600; color: #ffffff; margin-top: 4px; margin-bottom: 40px;">Team Weren Care</p>
          
//           <hr style="border: 0; border-top: 1px solid #232326; margin-bottom: 24px;" />

//           <p style="font-size: 12px; color: #71717a; line-height: 1.5; margin-bottom: 16px;">
//             You are receiving this email because it contains important information related to your Weren Care account profile initialization sequences. If you have questions, contact our desk at 
//             <a href="mailto:support@werencare.com" style="color: #00FF66; text-decoration: none;">support@werencare.com</a>.
//           </p>
          
//           <p style="font-size: 12px; color: #52525b; margin-bottom: 32px; margin-top: 0;">
//             © 2026 Weren Care Framework. Mobolaji Johnson Place, Lekki, Lagos.
//           </p>

//           <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 8px;">
//             <div style="font-size: 16px; font-weight: 700; color: #00FF66; letter-spacing: -0.5px;">
//               <span style="font-size: 18px; margin-right: 2px;">☺</span> weren care
//             </div>
//             <div style="font-size: 14px; color: #71717a; letter-spacing: 4px;">
//               𝕏  
//             </div>
//           </div>

//         </div>
//       </div>
//     `;

//     const clientSubject = formType.includes("OTP") || formType.includes("PROFILE") 
//       ? "🔒 Identity Verification Code Secure Pulse" 
//       : `Receipt Verified: Weren Care Action Acknowledgement`;

//     // 3. Dispatch Live Payloads via Brevo
//     // Send to Admin Notification Inbox
//     const adminDelivery = await fetch("https://api.brevo.com/v3/smtp/email", {
//       method: "POST",
//       headers: {
//         "accept": "application/json",
//         "api-key": apiKey,
//         "content-type": "application/json"
//       },
//       body: JSON.stringify({
//         sender: { name: "Weren Care Operations", email: "ctsnlgroup@gmail.com" },
//         to: [{ email: adminInbox, name: "System Admin Node" }],
//         replyTo: { email: senderEmail || "support@werencare.com" },
//         subject: `[ADMIN CORE ALERT] [${formType}] — ${subject}`,
//         htmlContent: adminHtml,
//       })
//     });

//     if (!adminDelivery.ok) {
//       const errorText = await adminDelivery.text();
//       throw new Error(`Brevo Admin Delivery failed: ${adminDelivery.status} - ${errorText}`);
//     }

//     // Send Confirmation Copy to User (only if a valid recipient email exists)
//     if (senderEmail && senderEmail.trim() !== "") {
//       const userDelivery = await fetch("https://api.brevo.com/v3/smtp/email", {
//         method: "POST",
//         headers: {
//           "accept": "application/json",
//           "api-key": apiKey,
//           "content-type": "application/json"
//         },
//         body: JSON.stringify({
//           sender: { name: "Weren Care Hub", email: "ctsnlgroup@gmail.com" },
//           to: [{ email: senderEmail }],
//           subject: clientSubject,
//           htmlContent: userHtml,
//         })
//       });

//       if (!userDelivery.ok) {
//         const errorText = await userDelivery.text();
//         console.warn(`⚠️ Warning: Brevo User Copy delivery failed: ${errorText}`);
//       }
//     }

//     return { success: true };

//   } catch (error: any) {
//     console.error("❌ Brevo HTTP distribution engine error:", error);
//     return { success: false, error: error.message || "Failed to execute serverless pipeline email relay." };
//   }
// }


// "use server";

// const adminInbox = process.env.MY_PERSONAL_EMAIL || "ctsnlgroup@gmail.com";

// interface FormPayload {
//   formType: "OTP" | "PARTNERSHIP" | "JOB_APPLICATION" | "ENQUIRY" | "PROFILE_EMAIL_CHANGE" | "PROFILE_PASSWORD_CHANGE";
//   senderEmail: string;
//   subject: string;
//   submissionData: Record<string, any>;
// }

// export async function sendFormToInbox(payload: FormPayload) {
//   try {
//     const apiKey = process.env.BREVO_API_KEY;

//     if (!apiKey) {
//       console.error("❌ CRITICAL: Brevo API execution halted. BREVO_API_KEY is missing from environment variables.");
//       return { 
//         success: false, 
//         error: "Internal communications subsystem offline. Configuration key missing." 
//       };
//     }

//     const { formType, senderEmail, subject, submissionData } = payload;
//     const userName = submissionData.fullName || 'there';

//     // 1. Build the Admin Notification Email Template (Dark Minimalist style)
//     let adminHtml = `
//       <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 40px 20px; background-color: #0b0c10; color: #f5f5f7; text-align: left;">
//         <div style="max-width: 550px; margin: 0 auto; background-color: #121214; border-radius: 16px; padding: 32px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
//           <h2 style="color: #00FF66; font-size: 20px; font-weight: 700; text-transform: uppercase; margin-bottom: 4px;">[System Alert]: ${formType}</h2>
//           <p style="font-size: 12px; color: #86868b; margin-top:0; margin-bottom:24px; font-family: monospace;">Weren Care Serverless Routing Pipeline</p>
//           <p style="font-size: 15px; line-height: 1.6;"><strong>Primary Actor/Sender:</strong> ${senderEmail}</p>
//           <hr style="border:0; border-top: 1px solid #232326; margin:24px 0;" />
//           <h3 style="font-size: 16px; color: #f5f5f7;">Submitted Payload Parameters:</h3>
//           <ul style="padding-left: 20px; line-height: 1.8; font-size: 14px; color: #d2d2d7;">
//     `;
    
//     for (const [key, value] of Object.entries(submissionData)) {
//       const displayValue = typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value);
//       adminHtml += `<li><strong>${key}:</strong> ${displayValue}</li>`;
//     }
//     adminHtml += `</ul></div></div>`;

//     // 2. Build the User's Premium Dark Theme Template (Matching your Crowdr Reference Style)
//     let dynamicContent = "";

//     if (formType === "OTP") {
//       dynamicContent = `
//         <h1 style="color: #ffffff; font-size: 28px; font-weight: 700; margin-bottom: 24px; letter-spacing: -0.5px;">Hi ${userName}, 👋</h1>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 20px;">We're so glad you're here! You're on your way to making the world a better place with Weren Care.</p>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 32px;">Once you verify your account using the unique operational token below, it should be smooth sailing from there.</p>
        
//         <div style="background-color: #1e1e22; border: 1px solid #2e2e33; padding: 24px; text-align: center; border-radius: 12px; margin-bottom: 32px;">
//           <span style="font-family: 'Courier New', monospace; font-size: 38px; font-weight: 800; letter-spacing: 6px; color: #00FF66;">${submissionData.generatedOtp}</span>
//         </div>
        
//         <div style="text-align: center; margin-bottom: 32px;">
//           <a href="#" style="background-color: #00FF66; color: #0b0c10; font-weight: 600; text-decoration: none; padding: 14px 40px; font-size: 15px; border-radius: 8px; display: inline-block; width: 85%;">Verify Account</a>
//         </div>
//       `;
//     } else if (formType === "JOB_APPLICATION") {
//       dynamicContent = `
//         <h1 style="color: #ffffff; font-size: 28px; font-weight: 700; margin-bottom: 24px;">Hi ${userName}, 💼</h1>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 20px;">Your registration package for the <strong>${submissionData.position}</strong> career track position has entered our evaluations pipeline node.</p>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 32px;">Our placement review board scans incoming portfolios weekly. If everything matches your profile, a team representative will lock in a call time with you.</p>
//       `;
//     } else if (formType === "PARTNERSHIP") {
//       dynamicContent = `
//         <h1 style="color: #ffffff; font-size: 28px; font-weight: 700; margin-bottom: 24px;">Greetings, 🤝</h1>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 20px;">Thank you for submitting your alliance credentials to explore strategic deployment models with Weren Care.</p>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 32px;">We have successfully logged your organization profile (<strong>${submissionData.orgName}</strong>) under our review framework.</p>
//       `;
//     } else if (formType === "ENQUIRY") {
//       dynamicContent = `
//         <h1 style="color: #ffffff; font-size: 28px; font-weight: 700; margin-bottom: 24px;">Hi ${userName}, 💬</h1>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 20px;">Thank you for reaching out to Weren Care. This message confirms that your inquiry regarding <strong>"${submissionData.subjectField || 'General Support'}"</strong> has been securely logged.</p>
//         <p style="font-size: 15px; line-height: 1.6; color: #a1a1aa; margin-bottom: 32px;">Our operations team will respond to your queries directly within 24 business hours.</p>
//       `;
//     }

//     // Full Premium Layout Wrapper Assembly
//     let userHtml = `
//       <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0c10; padding: 40px 20px; color: #e4e4e7; text-align: left;">
//         <div style="max-width: 550px; margin: 0 auto; background-color: #121214; border-radius: 16px; padding: 40px 32px; box-shadow: 0 4px 24px rgba(0,0,0,0.4);">
          
//           <!-- Brand Smiley/Logo Area -->
//           <div style="margin-bottom: 40px;">
//             <span style="font-size: 28px; color: #00FF66; font-weight: bold;">☺</span>
//           </div>

//           <!-- Main Dynamic Body Information Structure -->
//           ${dynamicContent}

//           <p style="font-size: 15px; color: #a1a1aa; margin-top: 24px; margin-bottom: 0;">Thank you,</p>
//           <p style="font-size: 15px; font-weight: 600; color: #ffffff; margin-top: 4px; margin-bottom: 40px;">Team Weren Care</p>
          
//           <hr style="border: 0; border-top: 1px solid #232326; margin-bottom: 24px;" />

//           <!-- Legal Footer Block -->
//           <p style="font-size: 12px; color: #71717a; line-height: 1.5; margin-bottom: 16px;">
//             You are receiving this email because it contains important information related to your Weren Care account profile initialization sequences. If you have questions, contact our desk at 
//             <a href="mailto:support@werencare.com" style="color: #00FF66; text-decoration: none;">support@werencare.com</a>.
//           </p>
          
//           <p style="font-size: 12px; color: #52525b; margin-bottom: 32px; margin-top: 0;">
//             © 2026 Weren Care Framework. Mobolaji Johnson Place, Lekki, Lagos.
//           </p>

//           <!-- Small App Footer Icon Branding Layout -->
//           <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 8px;">
//             <div style="font-size: 16px; font-weight: 700; color: #00FF66; letter-spacing: -0.5px;">
//               <span style="font-size: 18px; margin-right: 2px;">☺</span> weren care
//             </div>
//             <div style="font-size: 14px; color: #71717a; letter-spacing: 4px;">
//               𝕏  
//             </div>
//           </div>

//         </div>
//       </div>
//     `;

//     const clientSubject = formType.includes("OTP") || formType.includes("PROFILE") 
//       ? "🔒 Identity Verification Code Secure Pulse" 
//       : `Receipt Verified: Weren Care Action Acknowledgement`;

//     // 3. Dispatch Live Payloads via Brevo
//     // IMPORTANT: sender email MUST match your verified Brevo account email (ctsnlgroup@gmail.com)
//     const adminDelivery = await fetch("https://api.brevo.com/v3/smtp/email", {
//       method: "POST",
//       headers: {
//         "accept": "application/json",
//         "api-key": apiKey,
//         "content-type": "application/json"
//       },
//       body: JSON.stringify({
//         sender: { name: "Weren Care Operations", email: "ctsnlgroup@gmail.com" },
//         to: [{ email: adminInbox, name: "System Admin Node" }],
//         replyTo: { email: senderEmail },
//         subject: `[ADMIN CORE ALERT] [${formType}] — ${subject}`,
//         htmlContent: adminHtml,
//       })
//     });

//     await fetch("https://api.brevo.com/v3/smtp/email", {
//       method: "POST",
//       headers: {
//         "accept": "application/json",
//         "api-key": apiKey,
//         "content-type": "application/json"
//       },
//       body: JSON.stringify({
//         sender: { name: "Weren Care Hub", email: "ctsnlgroup@gmail.com" },
//         to: [{ email: senderEmail }],
//         subject: clientSubject,
//         htmlContent: userHtml,
//       })
//     });

//     if (!adminDelivery.ok) {
//       const errorText = await adminDelivery.text();
//       throw new Error(`Brevo API structural exception: ${adminDelivery.status} - ${errorText}`);
//     }

//     return { success: true };

//   } catch (error: any) {
//     console.error("❌ Brevo HTTP distribution engine error:", error);
//     return { success: false, error: error.message || "Failed to execute serverless pipeline email relay." };
//   }
// }


// "use server";

// const adminInbox = process.env.MY_PERSONAL_EMAIL || "ctsnlgroup@gmail.com";

// interface FormPayload {
//   formType: "OTP" | "PARTNERSHIP" | "JOB_APPLICATION" | "ENQUIRY" | "PROFILE_EMAIL_CHANGE" | "PROFILE_PASSWORD_CHANGE";
//   senderEmail: string;
//   subject: string;
//   submissionData: Record<string, any>;
// }

// export async function sendFormToInbox(payload: FormPayload) {
//   try {
//     const apiKey = process.env.BREVO_API_KEY;

//     // Safety fallback: prevents the application from hard-crashing if the key unloads
//     if (!apiKey) {
//       console.error("❌ CRITICAL: Brevo API execution halted. BREVO_API_KEY is missing from environment variables.");
//       return { 
//         success: false, 
//         error: "Internal communications subsystem offline. Configuration key missing." 
//       };
//     }

//     const { formType, senderEmail, subject, submissionData } = payload;

//     // 1. Build the Admin Notification Email Template
//     let adminHtml = `
//       <div style="font-family: sans-serif; padding: 24px; background-color: #fafafa; border: 1px solid #e5e7eb; border-radius: 12px; max-width: 600px; margin: 0 auto; color: #1a1a1a;">
//         <h2 style="color: #001F5C; font-size: 18px; text-transform: uppercase; margin-bottom: 4px; font-weight: 900;">[System Alert]: ${formType}</h2>
//         <p style="font-size: 11px; color: #9ca3af; font-family: monospace; margin-top:0; margin-bottom:20px;">Weren Care Serverless Routing Pipeline</p>
//         <p><strong>Primary Actor/Sender:</strong> ${senderEmail}</p>
//         <hr style="border:0; border-top: 1px solid #e5e7eb; margin:16px 0;" />
//         <h3>Submitted Payload Parameters:</h3>
//         <ul>
//     `;
    
//     for (const [key, value] of Object.entries(submissionData)) {
//       const displayValue = typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value);
//       adminHtml += `<li><strong>${key}:</strong> ${displayValue}</li>`;
//     }
//     adminHtml += `</ul></div>`;

//     // 2. Build the User's Automated Confirmation Receipt Template
//     let userHtml = `
//       <div style="font-family: sans-serif; color: #333; max-width: 550px; margin: 0 auto; border: 1px solid #e5e7eb; padding: 32px; border-radius: 16px; background-color: #fafafa;">
//         <h2 style="color: #001F5C; border-bottom: 2px solid #FFD700; padding-bottom: 12px; margin-top:0; font-weight:900; text-transform:uppercase; font-size:20px;">Weren Care Framework</h2>
//     `;

//     if (formType === "OTP") {
//       userHtml += `
//         <h3>Verify Your Identity</h3>
//         <p>Hello ${submissionData.fullName || 'there'},</p>
//         <p>Thank you for initiating your access profile request with Weren Care. Please use the secure 6-digit verification access code below to finalize your portal authorization:</p>
//         <div style="background-color: #ffffff; border: 1px solid #e5e7eb; padding: 20px; text-align: center; border-radius: 12px; margin: 24px 0;">
//           <span style="font-family: monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #001F5C;">${submissionData.generatedOtp}</span>
//         </div>
//         <p style="font-size: 12px; color: #6b7280;">This authorization token is active for 10 minutes. If you did not execute this profile window trigger, please safely disregard this notice.</p>
//       `;
//     } else if (formType === "JOB_APPLICATION") {
//       userHtml += `
//         <h3 style="color: #ca8a04;">Employment Dossier Received</h3>
//         <p>Hello ${submissionData.fullName || 'Applicant'},</p>
//         <p>This transmission confirms that your registration package for the <strong>${submissionData.position}</strong> career track position has successfully entered our evaluations pipeline node.</p>
//         <p>Our project placement review board scans incoming submissions weekly. If your background parameters line up with active structural openings, a team representative will contact you directly via this email address.</p>
//       `;
//     } else if (formType === "PARTNERSHIP") {
//       userHtml += `
//         <h3 style="color: #ca8a04;">Partnership Proposal Registered</h3>
//         <p>Thank you for submitting your alliance credentials to explore strategic, non-bureaucratic deployment models with Weren Care.</p>
//         <p>We have successfully cataloged your organization profile (<strong>${submissionData.orgName}</strong>) under our <em>${submissionData.partnerType}</em> framework. An impact deployment director will connect with your focal communications point within 48 business hours.</p>
//       `;
//     } else if (formType === "ENQUIRY") {
//       userHtml += `
//         <h3>Operational Support Ticket Created</h3>
//         <p>Hello ${submissionData.fullName || 'there'},</p>
//         <p>Thank you for reaching out to Weren Care. This email confirms that your inquiries regarding <strong>"${submissionData.subjectField || 'General Inquiry'}"</strong> have been safely recorded.</p>
//         <p>Our support Desk queue operates Monday through Friday, and we look forward to answering your questions comprehensively very shortly.</p>
//       `;
//     } else if (formType === "PROFILE_EMAIL_CHANGE") {
//       userHtml += `
//         <h3 style="color: #ca8a04;">⚠️ Action Required: Verify New Email Target</h3>
//         <p>You are receiving this notification because an account user on Weren Care requested to shift their primary system account address to this destination.</p>
//         <p style="font-size: 11px; color: #9ca3af;">If you did not request this account configuration modification, please contact security protocols immediately.</p>
//       `;
//     } else if (formType === "PROFILE_PASSWORD_CHANGE") {
//       userHtml += `
//         <h3 style="color: #ef4444;">🔐 Security Verification: Password Alteration Request</h3>
//         <p>A request has been declared to alter your secure account password settings.</p>
//         <p style="font-size: 11px; color: #9ca3af;">If this event was not triggered by you, change your access keys instantly to prevent credential hijack.</p>
//       `;
//     }

//     userHtml += `
//         <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
//         <p style="font-size: 11px; color: #9ca3af; text-align: center; margin: 0;">Automated pipeline notification tracking matrix — please do not reply to this text string.</p>
//       </div>
//     `;

//     // Determine target email subject line
//     const clientSubject = formType.includes("OTP") || formType.includes("PROFILE") 
//       ? "🔒 Identity Verification Code Secure Pulse" 
//       : `Receipt Verified: Weren Care Action Acknowledgement`;

//     // 3. Dispatch both payloads concurrently via a single optimized batch transaction to Brevo's endpoint
//     const brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
//       method: "POST",
//       headers: {
//         "accept": "application/json",
//         "api-key": apiKey,
//         "content-type": "application/json"
//       },
//       body: JSON.stringify({
//         // Brevo accepts multiple distinct target messaging parameters inside a single transaction request
//         // We can bundle both emails here or hit them via a mapping loop
//         sender: { name: "Weren Care Hub", email: "ctsnlgroup@gmail.com" },
//         // { name: "Weren Care Hub", email: adminInbox },
//         to: [
//           { email: adminInbox, name: "System Admin Node" }
//         ],
//         replyTo: { email: senderEmail }, // If admin replies, it goes back to the user's Gmail
//         subject: `[ADMIN CORE ALERT] [${formType}] — ${subject}`,
//         htmlContent: adminHtml,
//         // subject: `[ADMIN CORE ALERT] [${formType}] — ${subject}`,
//         // htmlContent: adminHtml,
//       })
//     });

//     // Send the user receipt copy
//     await fetch("https://api.brevo.com/v3/smtp/email", {
//       method: "POST",
//       headers: {
//         "accept": "application/json",
//         "api-key": apiKey,
//         "content-type": "application/json"
//       },
//       body: JSON.stringify({
//         sender: { name: "Weren Care Hub", email: "ctsnlgroup@gmail.com" },
//         to: [{ email: senderEmail }],
//         subject: clientSubject,
//         htmlContent: userHtml,
//       })
//     });

//     if (!brevoResponse.ok) {
//       const errorText = await brevoResponse.text();
//       throw new Error(`Brevo API responded with error status: ${brevoResponse.status} - ${errorText}`);
//     }

//     return { success: true };

//   } catch (error: any) {
//     console.error("❌ Brevo HTTP distribution engine error:", error);
//     return { success: false, error: error.message || "Failed to execute serverless pipeline email relay." };
//   }
// }



// "use server";

// import { Resend } from "resend";

// const resend = new Resend(process.env.RESEND_API_KEY);
// const adminInbox = process.env.MY_PERSONAL_EMAIL || "ctsnlgroup@gmail.com";

// interface FormPayload {
//   formType: "OTP" | "PARTNERSHIP" | "JOB_APPLICATION" | "ENQUIRY" | "PROFILE_EMAIL_CHANGE" | "PROFILE_PASSWORD_CHANGE";
//   senderEmail: string;
//   subject: string;
//   submissionData: Record<string, any>;
// }

// export async function sendFormToInbox(payload: FormPayload) {
//   try {
//     const { formType, senderEmail, subject, submissionData } = payload;

//     // 1. Build the Complete Admin Notification Email Bundle with Sanitized Key Value Stripping
//     let adminHtml = `
//       <div style="font-family: sans-serif; padding: 24px; background-color: #fafafa; border: 1px solid #e5e7eb; border-radius: 12px; max-width: 600px; margin: 0 auto; color: #1a1a1a;">
//         <h2 style="color: #001F5C; font-size: 18px; text-transform: uppercase; margin-bottom: 4px; font-weight: 900;">[System Alert]: ${formType}</h2>
//         <p style="font-size: 11px; color: #9ca3af; font-family: monospace; margin-top:0; margin-bottom:20px;">Weren Care Serverless Routing Pipeline</p>
//         <p><strong>Primary Actor/Sender:</strong> ${senderEmail}</p>
//         <hr style="border:0; border-top: 1px solid #e5e7eb; margin:16px 0;" />
//         <h3>Submitted Payload Parameters:</h3>
//         <ul>
//     `;
    
//     for (const [key, value] of Object.entries(submissionData)) {
//       const displayValue = typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value);
//       adminHtml += `<li><strong>${key}:</strong> ${displayValue}</li>`;
//     }
//     adminHtml += `</ul></div>`;

//     // 2. Build the User's Automated Confirmation Receipt Template
//     let userHtml = `
//       <div style="font-family: sans-serif; color: #333; max-width: 550px; margin: 0 auto; border: 1px solid #e5e7eb; padding: 32px; border-radius: 16px; background-color: #fafafa;">
//         <h2 style="color: #001F5C; border-bottom: 2px solid #FFD700; padding-bottom: 12px; margin-top:0; font-weight:900; text-transform:uppercase; font-size:20px;">Weren Care Framework</h2>
//     `;

//     if (formType === "OTP") {
//       userHtml += `
//         <h3>Verify Your Identity</h3>
//         <p>Hello ${submissionData.fullName || 'there'},</p>
//         <p>Thank you for initiating your access profile request with Weren Care. Please use the secure 6-digit verification access code below to finalize your portal authorization:</p>
//         <div style="background-color: #ffffff; border: 1px solid #e5e7eb; padding: 20px; text-align: center; border-radius: 12px; margin: 24px 0;">
//           <span style="font-family: monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #001F5C;">${submissionData.generatedOtp}</span>
//         </div>
//         <p style="font-size: 12px; color: #6b7280;">This authorization token is active for 10 minutes. If you did not execute this profile window trigger, please safely disregard this notice.</p>
//       `;
//     } else if (formType === "JOB_APPLICATION") {
//       userHtml += `
//         <h3 style="color: #ca8a04;">Employment Dossier Received</h3>
//         <p>Hello ${submissionData.fullName || 'Applicant'},</p>
//         <p>This transmission confirms that your registration package for the <strong>${submissionData.position}</strong> career track position has successfully entered our evaluations pipeline node.</p>
//         <p>Our project placement review board scans incoming submissions weekly. If your background parameters line up with active structural openings, a team representative will contact you directly via this email address.</p>
//       `;
//     } else if (formType === "PARTNERSHIP") {
//       userHtml += `
//         <h3 style="color: #ca8a04;">Partnership Proposal Registered</h3>
//         <p>Thank you for submitting your alliance credentials to explore strategic, non-bureaucratic deployment models with Weren Care.</p>
//         <p>We have successfully cataloged your organization profile (<strong>${submissionData.orgName}</strong>) under our <em>${submissionData.partnerType}</em> framework. An impact deployment director will connect with your focal communications point within 48 business hours.</p>
//       `;
//     } else if (formType === "ENQUIRY") {
//       userHtml += `
//         <h3>Operational Support Ticket Created</h3>
//         <p>Hello ${submissionData.fullName || 'there'},</p>
//         <p>Thank you for reaching out to Weren Care. This email confirms that your inquiries regarding <strong>"${submissionData.subjectField || 'General Inquiry'}"</strong> have been safely recorded.</p>
//         <p>Our support Desk queue operates Monday through Friday, and we look forward to answering your questions comprehensively very shortly.</p>
//       `;
//     } else if (formType === "PROFILE_EMAIL_CHANGE") {
//       userHtml += `
//         <h3 style="color: #ca8a04;">⚠️ Action Required: Verify New Email Target</h3>
//         <p>You are receiving this notification because an account user on Weren Care requested to shift their primary system account address to this destination.</p>
//         <p>To confirm that you own this inbox and finalize the modification process, please input this validation sequence code into your Profile Update Dashboard window:</p>
//         <div style="background-color: #ffffff; border: 1px solid #e5e7eb; padding: 20px; text-align: center; border-radius: 12px; margin: 24px 0;">
//           <span style="font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 6px; color: #ef4444;">${submissionData.generatedOtp}</span>
//         </div>
//         <p style="font-size: 11px; color: #9ca3af;">If you did not request this account configuration modification, please contact security protocols immediately.</p>
//       `;
//     } else if (formType === "PROFILE_PASSWORD_CHANGE") {
//       userHtml += `
//         <h3 style="color: #ef4444;">🔐 Security Verification: Password Alteration Request</h3>
//         <p>A request has been declared to alter your secure account password settings.</p>
//         <p>To authorize this authorization handoff update, input the administrative configuration code sequence displayed below within the next 10 minutes:</p>
//         <div style="background-color: #ffffff; border: 1px solid #e5e7eb; padding: 20px; text-align: center; border-radius: 12px; margin: 24px 0;">
//           <span style="font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 6px; color: #111827;">${submissionData.generatedOtp}</span>
//         </div>
//         <p style="font-size: 11px; color: #9ca3af;">If this event was not triggered by you, change your access keys instantly to prevent credential hijack.</p>
//       `;
//     }

//     userHtml += `
//         <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
//         <p style="font-size: 11px; color: #9ca3af; text-align: center; margin: 0;">Automated pipeline notification tracking matrix — please do not reply to this text string.</p>
//       </div>
//     `;

//     // 3. Dispatch Alert Bundle Directly to Your Personal Admin Mailbox
//     const adminDelivery = await resend.emails.send({
//       from: "Weren Care Operations <onboarding@resend.dev>",
//       to: adminInbox,
//       subject: `[ADMIN CORE ALERT] [${formType}] — ${subject}`,
//       replyTo: senderEmail,
//       html: adminHtml,
//     });

//     // 4. Dispatch Clean Auto-Reply Direct Confirmation Stream to User
//     const userDelivery = await resend.emails.send({
//       from: "Weren Care Support <onboarding@resend.dev>",
//       to: senderEmail,
//       subject: formType.includes("OTP") || formType.includes("PROFILE") ? "🔒 Identity Verification Code Secure Pulse" : `Receipt Verified: Weren Care Action Acknowledgement`,
//       html: userHtml,
//     });

//     return { 
//       success: true, 
//       adminMessageId: adminDelivery.data?.id, 
//       userMessageId: userDelivery.data?.id 
//     };

//   } catch (error: any) {
//     console.error("Resend engine halted deployment:", error);
//     return { success: false, error: error.message };
//   }
// }






// "use server";

// import { Resend } from "resend";

// const resend = new Resend(process.env.RESEND_API_KEY);
// const adminInbox = process.env.MY_PERSONAL_EMAIL || "ctsnlgroup@gmail.com";

// interface FormPayload {
//   formType: "OTP" | "PARTNERSHIP" | "JOB_APPLICATION" | "ENQUIRY" | "PROFILE_EMAIL_CHANGE" | "PROFILE_PASSWORD_CHANGE";
//   senderEmail: string;
//   subject: string;
//   submissionData: Record<string, any>;
// }

// export async function sendFormToInbox(payload: FormPayload) {
//   try {
//     const { formType, senderEmail, subject, submissionData } = payload;

//     // 1. Build the Complete Admin Notification Email Bundle
//     let adminHtml = `
//       <div style="font-family: sans-serif; padding: 24px; background-color: #fafafa; border: 1px solid #e5e7eb; border-radius: 12px; max-width: 600px; margin: 0 auto; color: #1a1a1a;">
//         <h2 style="color: #001F5C; font-size: 18px; text-transform: uppercase; margin-bottom: 4px; font-weight: 900;">[System Alert]: ${formType}</h2>
//         <p style="font-size: 11px; color: #9ca3af; font-family: monospace; margin-top:0; margin-bottom:20px;">Weren Care Serverless Routing Pipeline</p>
//         <p><strong>Primary Actor/Sender:</strong> ${senderEmail}</p>
//         <hr style="border:0; border-top: 1px solid #e5e7eb; margin:16px 0;" />
//         <h3>Submitted Payload Parameters:</h3>
//         <ul>
//     `;
//     for (const [key, value] of Object.entries(submissionData)) {
//       adminHtml += `<li><strong>${key}:</strong> ${typeof value === 'object' ? JSON.stringify(value) : value}</li>`;
//     }
//     adminHtml += `</ul></div>`;

//     // 2. Build the User's Automated Confirmation Receipt Template
//     let userHtml = `
//       <div style="font-family: sans-serif; color: #333; max-width: 550px; margin: 0 auto; border: 1px solid #e5e7eb; padding: 32px; border-radius: 16px; background-color: #fafafa;">
//         <h2 style="color: #001F5C; border-bottom: 2px solid #FFD700; padding-bottom: 12px; margin-top:0; font-weight:900; text-transform:uppercase; font-size:20px;">Weren Care Framework</h2>
//     `;

//     if (formType === "OTP") {
//       userHtml += `
//         <h3>Verify Your Identity</h3>
//         <p>Hello ${submissionData.fullName || 'there'},</p>
//         <p>Thank you for initiating your access profile request with Weren Care. Please use the secure 6-digit verification access code below to finalize your portal authorization:</p>
//         <div style="background-color: #ffffff; border: 1px solid #e5e7eb; padding: 20px; text-align: center; border-radius: 12px; margin: 24px 0;">
//           <span style="font-family: monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #001F5C;">${submissionData.generatedOtp}</span>
//         </div>
//         <p style="font-size: 12px; color: #6b7280;">This authorization token is active for 10 minutes. If you did not execute this profile window trigger, please safely disregard this notice.</p>
//       `;
//     } else if (formType === "JOB_APPLICATION") {
//       userHtml += `
//         <h3 style="color: #ca8a04;">Employment Dossier Received</h3>
//         <p>Hello ${submissionData.fullName || 'Applicant'},</p>
//         <p>This transmission confirms that your registration package for the <strong>${submissionData.position}</strong> career track position has successfully entered our evaluations pipeline node.</p>
//         <p>Our project placement review board scans incoming submissions weekly. If your background parameters line up with active structural openings, a team representative will contact you directly via this email address.</p>
//       `;
//     } else if (formType === "PARTNERSHIP") {
//       userHtml += `
//         <h3 style="color: #ca8a04;">Partnership Proposal Registered</h3>
//         <p>Thank you for submitting your alliance credentials to explore strategic, non-bureaucratic deployment models with Weren Care.</p>
//         <p>We have successfully cataloged your organization profile (<strong>${submissionData.orgName}</strong>) under our <em>${submissionData.partnerType}</em> framework. An impact deployment director will connect with your focal communications point within 48 business hours.</p>
//       `;
//     } else if (formType === "ENQUIRY") {
//       userHtml += `
//         <h3>Operational Support Ticket Created</h3>
//         <p>Hello ${submissionData.fullName || 'there'},</p>
//         <p>Thank you for reaching out to Weren Care. This email confirms that your inquiries regarding <strong>"${submissionData.subjectField || 'General Inquiry'}"</strong> have been safely recorded.</p>
//         <p>Our support Desk queue operates Monday through Friday, and we look forward to answering your questions comprehensively very shortly.</p>
//       `;
//     } else if (formType === "PROFILE_EMAIL_CHANGE") {
//       userHtml += `
//         <h3 style="color: #ca8a04;">⚠️ Action Required: Verify New Email Target</h3>
//         <p>You are receiving this notification because an account user on Weren Care requested to shift their primary system account address to this destination.</p>
//         <p>To confirm that you own this inbox and finalize the modification process, please input this validation sequence code into your Profile Update Dashboard window:</p>
//         <div style="background-color: #ffffff; border: 1px solid #e5e7eb; padding: 20px; text-align: center; border-radius: 12px; margin: 24px 0;">
//           <span style="font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 6px; color: #ef4444;">${submissionData.generatedOtp}</span>
//         </div>
//         <p style="font-size: 11px; color: #9ca3af;">If you did not request this account configuration modification, please contact security protocols immediately.</p>
//       `;
//     } else if (formType === "PROFILE_PASSWORD_CHANGE") {
//       userHtml += `
//         <h3 style="color: #ef4444;">🔐 Security Verification: Password Alteration Request</h3>
//         <p>A request has been declared to alter your secure account password settings.</p>
//         <p>To authorize this authorization handoff update, input the administrative configuration code sequence displayed below within the next 10 minutes:</p>
//         <div style="background-color: #ffffff; border: 1px solid #e5e7eb; padding: 20px; text-align: center; border-radius: 12px; margin: 24px 0;">
//           <span style="font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 6px; color: #111827;">${submissionData.generatedOtp}</span>
//         </div>
//         <p style="font-size: 11px; color: #9ca3af;">If this event was not triggered by you, change your access keys instantly to prevent credential hijack.</p>
//       `;
//     }

//     userHtml += `
//         <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
//         <p style="font-size: 11px; color: #9ca3af; text-align: center; margin: 0;">Automated pipeline notification tracking matrix — please do not reply to this text string.</p>
//       </div>
//     `;

//     const generatedOtp = "123456"; // Your generated code
//     // 3. Dispatch Alert Bundle Directly to Your Personal Admin Mailbox
//     const adminDelivery = await resend.emails.send({
//       from: "Weren Care Operations <onboarding@resend.dev>",
//       to: adminInbox,
//       subject: `[ADMIN CORE ALERT] [${formType}] — ${subject}`,
//       replyTo: senderEmail,
//       html: adminHtml,
//     });

//     // 4. Dispatch Clean Auto-Reply Direct Confirmation Stream to User
//     const userDelivery = await resend.emails.send({
//       from: "Weren Care Support <onboarding@resend.dev>",
//       to: senderEmail,
//       subject: formType.includes("OTP") || formType.includes("PROFILE") ? "🔒 Identity Verification Code Secure Pulse" : `Receipt Verified: Weren Care Action Acknowledgement`,
//       html: userHtml,
//     });

//     return { 
//       success: true, 
//       adminMessageId: adminDelivery.data?.id, 
//       userMessageId: userDelivery.data?.id 
//     };

//   } catch (error: any) {
//     console.error("Resend engine halted deployment:", error);
//     return { success: false, error: error.message };
//   }
// }