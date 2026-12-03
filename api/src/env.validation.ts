import { plainToInstance } from 'class-transformer';
import { IsEnum, IsNumber, IsString, validateSync } from 'class-validator';

enum Environment {
    Development = 'development',
    Production = 'production',
    Test = 'test',
}

class EnvVariables {
    @IsEnum(Environment)
    NODE_ENV: Environment;

    @IsString()
    JWT_SECRET: string;

    @IsString()
    EMAIL_SECRET: string;

  
    @IsNumber()
    PORT: number;

    @IsString()
    DB_HOST: string;


    @IsNumber()
    DB_PORT: number;

    @IsString()
    DB_USERNAME: string;

    @IsString()
    DB_PASSWORD: string;

    @IsString()
    DB_NAME: string;


    @IsString()
    MAIL_HOST: string;

    @IsNumber()
    MAIL_PORT: number;

    @IsString()
    MAIL_USER: string;

    @IsString()
    MAIL_PASS: string;

    @IsString()
    MAIL_FROM: string;

    @IsString()
    SENDER_EMAIL: string;

    @IsString()
    ADMIN_EMAIL: string;

    @IsString()
    REDIS_HOST: string;

    @IsNumber()
    REDIS_PORT: number;

    @IsString()
    REDIS_PASSWORD: string;

    @IsString()
    REDIS_TLS: string;

    @IsString()
    RESEND_API_KEY: string;

}

export function validate(config: Record<string, unknown>){
    const validateConfig = plainToInstance(EnvVariables, config,{
        enableImplicitConversion: true
    })

    const errors = validateSync(validateConfig, {
        skipMissingProperties: false
    })

    if(errors.length > 0) {
        throw new Error(errors.toString())
    }

    return validateConfig
}