import nodemailer from "nodemailer";

// Email configuration
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

export interface EmailParams {
  to: string;
  subject: string;
  body: string;
  isHtml?: boolean;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.error("Email credentials not configured");
      return false;
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: params.to,
      subject: params.subject,
      [params.isHtml ? "html" : "text"]: params.body,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${params.to}`);
    return true;
  } catch (error) {
    console.error("Email sending failed:", error);
    return false;
  }
}

// Email templates
export const emailTemplates = {
  withdrawalApproved: (amount: number) => ({
    subject: "XNRT Withdrawal Approved",
    body: `
      <h2>Withdrawal Approved</h2>
      <p>Your withdrawal request for ${amount} XNRT has been approved and processed.</p>
      <p>Thank you for using the XNRT platform!</p>
    `,
    isHtml: true,
  }),

  withdrawalRejected: (amount: number, reason?: string) => ({
    subject: "XNRT Withdrawal Rejected",
    body: `
      <h2>Withdrawal Rejected</h2>
      <p>Your withdrawal request for ${amount} XNRT has been rejected.</p>
      ${reason ? `<p>Reason: ${reason}</p>` : ""}
      <p>The amount has been refunded to your wallet.</p>
    `,
    isHtml: true,
  }),

  kycApproved: () => ({
    subject: "KYC Verification Approved",
    body: `
      <h2>KYC Verification Approved</h2>
      <p>Congratulations! Your KYC verification has been approved.</p>
      <p>You now have full access to all XNRT platform features.</p>
    `,
    isHtml: true,
  }),

  kycRejected: (reason?: string) => ({
    subject: "KYC Verification Rejected",
    body: `
      <h2>KYC Verification Rejected</h2>
      <p>Your KYC verification has been rejected.</p>
      ${reason ? `<p>Reason: ${reason}</p>` : ""}
      <p>Please submit new documents to complete your verification.</p>
    `,
    isHtml: true,
  }),

  miningReward: (amount: number) => ({
    subject: "Mining Rewards Claimed",
    body: `
      <h2>Mining Rewards Claimed</h2>
      <p>You have successfully claimed ${amount} XNRT from your mining session!</p>
      <p>Keep mining to earn more rewards.</p>
    `,
    isHtml: true,
  }),

  referralReward: (amount: number, referredUser: string) => ({
    subject: "Referral Reward Earned",
    body: `
      <h2>Referral Reward Earned</h2>
      <p>You've earned ${amount} XNRT for referring ${referredUser}!</p>
      <p>Keep referring friends to earn more rewards.</p>
    `,
    isHtml: true,
  }),
};
