import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { Queue } from "bullmq";
import { VerificationPurpose } from "../auth/entities/email-verification-challenge.entity";
import { MAIL_QUEUE, SEND_FORGOT_PASSWORD_CODE, SEND_VERIFICATION_CODE, VerificationMailJob } from "./mail.constants";

@Injectable()
export class MailProducer{
    constructor(
        @InjectQueue(MAIL_QUEUE)
        private readonly queue: Queue<VerificationMailJob>
    ){}

    sendVerificationCode(to:string,name:string,
        code:string, purpose:VerificationPurpose){
            switch (purpose){
                case VerificationPurpose.REGISTRATION:
                case VerificationPurpose.EMAIL_CHANGE:
                    return this.queue.add(SEND_VERIFICATION_CODE,{
                        to,name,code,purpose
                    })
                case VerificationPurpose.PASSWORD_RESET:
                    return this.queue.add(SEND_FORGOT_PASSWORD_CODE, {
                        to,name,code,purpose
                    })
                default:
                    throw new Error(`Unsupported verification purpose: ${purpose}`)
            }
    }
}