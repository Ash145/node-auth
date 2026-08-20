import {email, z} from "zod";

export const registerSchema = z.object({
    name: z.string().min(3),
    email: z.email().toLowerCase(),
    password: z.string().min(6)
});

export const userSchema = z.object({
    email: z.email().toLowerCase(),
    password: z.string().min(6)
})