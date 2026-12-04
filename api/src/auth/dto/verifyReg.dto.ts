import { IsNotEmpty, IsString, Matches } from "class-validator";

export class VerifyRegDTO{
    @IsString()
    @IsNotEmpty()
    email: string;

    @Matches(/^\d{6}$/)
    code: string;
}