import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { EmailVerificationChallenge } from "../../auth/entities/email-verification-challenge.entity";
import { RefreshToken } from "../../auth/entities/refresh-token.entity";
import { Subscription } from "../../subscription/entities/subscription.entity";

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column({unique: true})
    email: string;

    @Column({default:false})
    isEmailVerified: boolean;

    @Column()
    password: string;

    @Column({type:"varchar", unique: true, nullable:true})
    pendingEmail: string | null;

    @OneToMany(() => RefreshToken, token => token.user)
    refreshTokens: RefreshToken[];

    @OneToMany(() => EmailVerificationChallenge, challenge => challenge.user)
    verificationChallenges: EmailVerificationChallenge[];

    @OneToMany(() => Subscription, sub => sub.user)
    subscriptions: Subscription[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
