import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "../../users/entities/user.entity";

@Entity('subscription')
export class Subscription {
    @PrimaryGeneratedColumn('uuid')
    id:string;

    @Column()
    name: string;

    @Column({ type: 'varchar', length: 64, default: 'generic' })
    iconName: string;

    @Column({nullable:true})
    plan: string;

    @Column({ type: 'varchar', nullable: true })
    paymentMethod: string | null;

    @Column()
    category: string;

    @Column()
    status: string;

    @Column({type:'decimal'})
    price: number;

    @Column()
    currency: string;

    @Column()
    billing: string;

    @Column()
    color: string;

    @ManyToOne(() => User, user => user.subscriptions, {onDelete:"CASCADE"})
    @JoinColumn()
    user: User;

    @Column()
    renewalDate: Date;

    @Column()
    startDate: Date;
}

