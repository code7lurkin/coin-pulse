import type { RequestHandler } from 'express';
import { db } from '../db';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { signUpSchema } from '../Schema/auth.schema';
import { sendEmail } from '../utils/sendEmails';
import { randomBytes, createHash } from 'node:crypto';


export const signUp: RequestHandler = async (req, res, next) => {
    const session = await db.connect();

    try {
        const parsed = signUpSchema.safeParse(req.body);

        if (!parsed.success) {
            res.status(400).json({
                success: false,
                message: "Enter a valid email and a password of at least 8 characters",
            });
            return;
        }

        const { email, password } = parsed.data;
        const normalizedEmail = email.trim().toLowerCase();

        await session.query("BEGIN");

        const { rows } = await session.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (rows.length > 0) {
            const error = new Error("User already exists") as Error & {
                statusCode: number;
            };

            error.statusCode = 409;
            throw error;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Generate verification token
        const verificationToken = crypto.randomBytes(32).toString("hex");

        // Hash the token before storing it
        const verificationTokenHash = crypto
            .createHash("sha256")
            .update(verificationToken)
            .digest("hex");

        // Token expires in 15 minutes
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        // Create unverified user
        const newUser = await session.query(
            `INSERT INTO users (
                email,
                password_hash,
                is_verified,
                verification_token_hash,
                verification_token_expires_at
            )
            VALUES ($1, $2, FALSE, $3, $4)
            RETURNING id, email, created_at`,
            [
                normalizedEmail,
                hashedPassword,
                verificationTokenHash,
                expiresAt,
            ]
        );

        const user = newUser.rows[0]!;

        await session.query("COMMIT");

        // Create verification link
        const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

        // Send verification email
        await sendEmail(
            normalizedEmail,
            "Verify your CoinPulse account",
            `
                <div style="font-family: Arial, sans-serif; padding: 24px;">
                    <h2>Welcome to CoinPulse!</h2>
                    <p>Thanks for signing up. Please verify your email address to activate your account.</p>

                    <a href="${verificationLink}"
                       style="
                           display: inline-block;
                           padding: 12px 20px;
                           background-color: #6366f1;
                           color: white;
                           text-decoration: none;
                           border-radius: 8px;
                       ">
                       Verify Email
                    </a>

                    <p>This link expires in 15 minutes.</p>
                    <p>If you didn't create this account, you can ignore this email.</p>
                </div>
            `
        );

        res.status(201).json({
            success: true,
            message: "Account created. Please check your email to verify your account.",
            data: {
                user,
            },
        });

    } catch (error) {
        try {
            await session.query("ROLLBACK");
        } catch {
            // Transaction may already have been committed
        }

        next(error);
    } finally {
        session.release();
    }
}; 

export const verifyEmail: RequestHandler = async (req, res, next) => {
    const session = await db.connect();

    try {
        const { token } = req.body;

        if (!token || typeof token !== 'string') {
            res.status(400).json({
                success: false,
                message: 'Verification token is required',
            });
            return;
        }

        // Hash the token received from the frontend
        const hashedToken = createHash('sha256')
            .update(token)
            .digest('hex');

        // Find user with matching, unexpired verification token
        const result = await session.query(
            `SELECT id FROM users
             WHERE verification_token_hash = $1
             AND verification_token_expires_at > NOW()
             AND is_verified = FALSE`,
            [hashedToken]
        );

        if (result.rows.length === 0) {
            res.status(400).json({
                success: false,
                message: 'Invalid or expired verification link',
            });
            return;
        }

        const userId = result.rows[0].id;

        // Verify account and remove token
        await session.query(
            `UPDATE users
             SET is_verified = TRUE,
                 verification_token_hash = NULL,
                 verification_token_expires_at = NULL
             WHERE id = $1`,
            [userId]
        );

        res.status(200).json({
            success: true,
            message: 'Email verified successfully. You can now sign in.',
        });

    } catch (error) {
        next(error);
    } finally {
        session.release();
    }
};


export const resendVerificationEmail: RequestHandler = async (req, res, next) => {
    const session = await db.connect();

    try {
        const { email } = req.body;

        if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
            res.status(400).json({
                success: false,
                message: "Please provide a valid email address.",
            });
            return;
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Generate a fresh verification token
        const verificationToken = randomBytes(32).toString("hex");

        const hashedToken = createHash("sha256")
            .update(verificationToken)
            .digest("hex");

        // Replace the old token and extend its expiry
        const result = await session.query(
            `UPDATE users
             SET verification_token_hash = $1,
                 verification_token_expires_at = NOW() + INTERVAL '15 minutes'
             WHERE email = $2
               AND is_verified = FALSE
             RETURNING id`,
            [hashedToken, normalizedEmail]
        );

        // Only send an email if an unverified account exists
        if (result.rows.length > 0) {
            const verificationLink =
                `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

            await sendEmail(
                normalizedEmail,
                "Verify your CoinPulse account",
                `
                    <div style="font-family: Arial, sans-serif; padding: 24px;">
                        <h2>Verify your CoinPulse account</h2>
                        <p>You requested a new verification link.</p>

                        <a href="${verificationLink}"
                           style="
                               display: inline-block;
                               padding: 12px 20px;
                               background-color: #6366f1;
                               color: white;
                               text-decoration: none;
                               border-radius: 8px;
                           ">
                           Verify Email
                        </a>

                        <p>This link expires in 15 minutes.</p>
                        <p>If you didn't request this email, you can ignore it.</p>
                    </div>
                `
            );
        }

        res.status(200).json({
            success: true,
            message: "If an unverified account exists for that email, a verification link has been sent.",
        });

    } catch (error) {
        next(error);
    } finally {
        session.release();
    }
};


export const signIn : RequestHandler = async (req, res, next) => {
    const session = await db.connect();

    try{
        const parsed = signUpSchema.safeParse(req.body)
        if (!parsed.success) {
            res.status(400).json({ error: "Enter a valid email and a password of at least 8 characters" })
            return
        }
        const {email, password} = parsed.data;

        const result = await session.query(
            'SELECT * FROM users WHERE email = $1', [email]
        )

        const user = result.rows[0]

        if (!user) {
            res.status(404).json({
                success: false,
                message: 'Invalid password or email'
            })
            return;
        }

        if (!user.is_verified) {
            res.status(403).json({
                success: false,
                message: 'Please verify your email before signing in.',
            });
            return;
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        ) 

        if(!isPasswordValid) {
            res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            })
            return;
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET!,
            { expiresIn: "7d" }
        );

        res.status(200).json({
            success: true,
            message: "Successfully Logged in",
            data: {
                token,
                user: {
                    id: user.id,
                    email: user.email
                }
            }
        });

    }catch (err) {
        next(err);
    }finally {
        session.release()
    }
}

export const deleteAccount: RequestHandler= async (req, res, next) => {

    const session = await db.connect()
    await session.query('BEGIN')

    try{
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }

        const result = await session.query(
            "DELETE FROM users WHERE id = $1 RETURNING id",
            [userId]
        );

        if (result.rowCount === 0) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Account deleted successfully",
        });

        await session.query('COMMIT')

    }catch(err) {
        next(err);
    }finally {
        session.release();
    }

}

export const getMe: RequestHandler = async (req, res, next) => {
    const session = await db.connect()
    
    try {
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }

        const result = await session.query(
            "SELECT id, email, created_at FROM users WHERE id = $1",
            [userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: {
                user: result.rows[0],

            }
        });

    } catch (error) {
        next(error);
    }
};