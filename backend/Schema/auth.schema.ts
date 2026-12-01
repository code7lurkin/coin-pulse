import {z} from 'zod';

export const signUpSchema = z.object({
    email: z.string().trim().toLowerCase().max(254).check(z.email()),
    password: z.string().min(8).max(128)
})

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).check(z.email()),
  password: z.string().min(1).max(128),
})

export type SignUpBody = z.infer<typeof signUpSchema>