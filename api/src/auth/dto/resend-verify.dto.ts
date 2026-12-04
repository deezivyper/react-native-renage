import { IsEmail } from "class-validator";

export class ResendVerifyDTO{
    @IsEmail()
    email: string;
}