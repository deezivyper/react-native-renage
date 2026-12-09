import { IsDate, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CreateSubscriptionDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    iconName: string;

    @IsOptional()
    @IsString()
    plan: string;

    @IsString()
    @IsNotEmpty()
    category: string;

    @IsString()
    @IsIn(['active', 'paused', 'cancelled'])
    status: string;

    @IsOptional()
    @IsString()
    paymentMethod?: string;

    @IsNumber()
    @IsNotEmpty()
    price: number;

    @IsString()
    @IsNotEmpty()
    currency: string;

    @IsString()
    @IsIn(['Monthly', 'Yearly'])
    @IsNotEmpty()
    billing: string;

    @IsString()
    @IsNotEmpty()
    color: string;

    @IsDate()
    @IsNotEmpty()
    renewalDate: Date;

    @IsDate()
    @IsNotEmpty()
    startDate: Date;
}

