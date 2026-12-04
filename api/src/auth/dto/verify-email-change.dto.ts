import { Matches } from 'class-validator';

export class VerifyEmailChangeDto {
  @Matches(/^\d{6}$/)
  code: string;
}
