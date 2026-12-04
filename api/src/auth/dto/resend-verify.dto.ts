import { IsNotEmpty, IsString } from "class-validator";

export class ResendVerifyDTO{
    @IsString()
    @IsNotEmpty()
    email: string;
}