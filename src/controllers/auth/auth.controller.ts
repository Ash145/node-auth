import { Request, Response } from "express";
import { registerSchema, userSchema } from "./auth.schema";
import { User } from "../../models/user.model";
import { checkPassword, hashPassword } from "../../lib/hash";
import jwt from "jsonwebtoken";
import { sendEmail } from "../../lib/email";
import { createAccessToken, createRefreshToken } from "../../lib/token";


export const registerHandler = async(req: Request, res: Response) => {

    try {
        const result = registerSchema.safeParse(req.body);
    
        if(!result.success) {
            return res.status(400).json({
                message: "Invalid data format",
                error: result.error.flatten()
            });
        }

        const { name, email, password } = result.data;

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({ email: normalizedEmail });

        if(existingUser) {
            return res.status(409).json({
                message: "Email is already in use. Try different email"
            });
        }

        const passwordHash = await hashPassword(password);

        const newUser = await User.create({
            name,
            email: normalizedEmail,
            password: passwordHash,
            role: 'user',
            twoFactorEnabled: false,
            isEmailVerified: false
        });

        const verificationToken = jwt.sign(
            {
                sub: newUser.id
            },
            process.env.JWT_ACCESS_TOKEN_SECRET!,
            {
                expiresIn: "2d"
            }
        );

        const verificationURL = `${getAppUrl}/auth/verify-email?token=${verificationToken}`;

        await sendEmail(
            newUser.email,
            "Email Verification",
            `<P>Verify your email</p>
            <p><a href=${verificationURL}>${verificationURL}</a></p>`
        );

        return

    } catch (err) {
        console.log("Error")
    }
};

export const verifyEmailHandler = async(req: Request, res: Response) => {
    const token = req.query.token as string | undefined;

    if(!token) {
        return res.status(400).json({
            message: "Token not found"
        });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_ACCESS_TOKEN_SECRET!) as {
            sub: string
        }

        const user = await User.findById(payload.sub);

        if(!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        if(user.isEmailVerified) {
            return res.json({
                message: "Email already verified"
            });
        }

        user.isEmailVerified = true;

        await user.save();

        return res.json({
            message: "Email verified successfully. You can now proceed to login"
        });

    } catch (err) {
        console.log("Error in email verification", err);
        return res.status(500).json({
            message: "Interner Server Error"
        });
    }
} 

export const loginHandler = async(req: Request, res: Response) => {
    try {
        const result = userSchema.safeParse(req.body);

        if(!result.success) {
            return res.status(400).json({
                message: "Invalid data format",
                error: result.error.flatten()
            });
        }

        const { email, password } = result.data;
        const normalizedEmail = email.toLowerCase().trim();

        const user = await User.findOne({ email: normalizedEmail });

        if(!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = checkPassword(password, user.password);

        if(!isPasswordCorrect) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        if(!user.isEmailVerified) {
            return res.status(403).json({
                message: "Please verify your email before logging in"
            });
        }

        const accessToken = createAccessToken(user.id, user.role, user.tokenVersion);
        const refreshToken = createRefreshToken(user.id, user.tokenVersion);

        const isProduction = process.env.NODE_ENV === "production";

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: isProduction,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "Login successfull",
            accessToken,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
                twoFA: user.twoFactorEnabled
            }
        });

    } catch(err) {
        console.log("Error while logging in", err);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    } 
}

const getAppUrl = () => {
    const appURL = `http://localhost:${process.env.PORT || 5000}`;
    return appURL;
}