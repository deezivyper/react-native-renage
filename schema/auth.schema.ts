import { z } from 'zod'

export const signinSchema = z.object({
    email:z 
    .email('Enter a valid email address')
    .trim()
    .min(1, 'Email is required'),

    password: z
    .string()
    .min(1, 'Password is required')
})

export const signupSchema = z.object({
    name: z.
    string()
    .trim()
    .min(2,'Name is required'),

    email : z
        .email('Enter a valid email')
        .trim()
        .min(1, 'Email is required'),

    password: z 
        .string()
        .min(6, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain an uppercase letter')
        .regex(/[a-z]/, 'Password must contain a lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number')
        .regex(/[@$!%?&]/, 'Password must contain a special character'),
    
    confirmPassword: z
        .string()
        .min(1, 'Please confirm your password')

})

.refine(data => data.password === data.confirmPassword,{
    message: "Password don't match",
    path: ['confirmPassword']
})

export const forgotPasswordSchema = z.object({
    email: z
        .email()
        .trim()
})

export const resetPassSchema = z.object({
    newPassword: z  
        .string()
        .min(6, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain an uppercase letter')
        .regex(/[a-z]/, 'Password must contain a lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number')
        .regex(/[@$!%?&]/, 'Password must contain a special character'),
    
    confirmPasswordr: z
        .string()
        .min(1, 'Please confirm your password')
})

.refine(data => data.newPassword === data.confirmPasswordr,{
    message: "Password don't match",
    path: ['confirmPasswordr']
})

const optionalPasswordSchema = z
    .union([
        z.literal(''),
        z
            .string()
            .min(6, 'Password must be at least 8 characters')
            .regex(/[A-Z]/, 'Password must contain an uppercase letter')
            .regex(/[a-z]/, 'Password must contain a lowercase letter')
            .regex(/[0-9]/, 'Password must contain at least one number')
            .regex(/[@$!%?&]/, 'Password must contain a special character'),
    ])
    .transform((value) => (value === '' ? undefined : value));

export const updateProfileSchema = z.object({
    name: z
    .string()
    .trim()
    .min(1, 'Please enter your name'),

    email: z
    .email('Enter a valid email address')
    .trim(),

    passwordp: optionalPasswordSchema,
    confirmPasswordp: z
        .union([
            z.literal(''),
            z.string().min(1, 'Please confirm your password'),
        ])
        .transform((value) => (value === '' ? undefined : value)),
})

.refine(data => data.passwordp === data.confirmPasswordp,{
    message: "Password don't match",
    path: ['confirmPasswordp']
})
export type SigninFormType = z.infer<typeof signinSchema>
export type SignupFormType = z.infer<typeof signupSchema>
export type ForgotPassType = z.infer<typeof forgotPasswordSchema>
export type ResetPassType = z.infer<typeof resetPassSchema>
export type ProfileUpdateType = z.infer<typeof updateProfileSchema>
export type ProfileUpdateInputType = z.input<typeof updateProfileSchema>