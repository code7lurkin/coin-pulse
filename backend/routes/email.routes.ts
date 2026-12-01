import { Router } from "express";
import { sendEmail } from "../utils/sendEmails";

const emailRouter = Router();

emailRouter.get("/test-email", async (req, res, next) => {
    try {
        await sendEmail(
            "puffymuffymuffins@gmail.com", // your Resend account email
            "CoinPulse Email Test",
            `
                <h1>Welcome to CoinPulse!</h1>
                <p>Your email service is working successfully.</p>
            `
        );

        res.status(200).json({
            success: true,
            message: "Test email sent successfully",
        });
    } catch (error) {
        next(error);
    }
});

export default emailRouter;