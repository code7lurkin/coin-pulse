import { Router } from "express";
import { signIn, signUp, deleteAccount, getMe, verifyEmail, resendVerificationEmail } from "../controllers/auth.controller";
import { authLimiter } from "../Middlewares/rateLimit.middleware";
import { authMiddleware } from "../Middlewares/auth.middleware";
 

const authRouter = Router();

authRouter.post('/sign-up', authLimiter, signUp);
authRouter.post('/sign-in', authLimiter, signIn);
authRouter.post('/verify-email', verifyEmail);
authRouter.post("/resend-verification",authLimiter, resendVerificationEmail);
authRouter.post('/', authMiddleware, deleteAccount);
authRouter.get("/me", authMiddleware, getMe);
export default authRouter;