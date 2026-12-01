import { env } from "node:process";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendEmail = async (
    to: string,
    subject: string,
    html: string
) => {
    const { data, error } = await resend.emails.send({
        from: `CoinPulse <${env.RESEND_FROM_EMAIL}>`,
        to,
        subject,
        html,
    });

    if (error) {
        console.error("Resend error:", error);
        throw new Error("Failed to send email");
    }

    return data;
};