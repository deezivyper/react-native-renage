import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { Subscription } from './entities/subscription.entity';

@Injectable()
export class SubscriptionService {
  constructor(
    @InjectRepository(Subscription)
    private subRepo: Repository<Subscription>
  ){}

  create(dto: CreateSubscriptionDto, userId: string) {
    return this.subRepo.save(
      this.subRepo.create({ ...dto, user: { id: userId } }),
    );
  }

  async monthlySpend(userId: string): Promise<{ currency: string; monthlySpend: number }[]> {
    const subscriptions = await this.subRepo
      .createQueryBuilder('sub')
      .select(['sub.id', 'sub.name', 'sub.price', 'sub.currency', 'sub.billing'])
      .innerJoin('sub.user', 'user')
      .where('user.id = :userId', { userId })
      .andWhere('sub.status = :status', { status: 'active' })
      .getMany();

    const totals = new Map<string, number>();

    for (const subscription of subscriptions) {
      const price = Number(subscription.price);
      if (!Number.isFinite(price) || price < 0) {
        throw new InternalServerErrorException(
          `Invalid price for subscription "${subscription.name}"`,
        );
      }

      let monthlyAmount: number;
      switch (subscription.billing.trim().toLowerCase()) {
        case 'monthly':
          monthlyAmount = price;
          break;
        case 'yearly':
          monthlyAmount = price / 12;
          break;
        default:
          throw new InternalServerErrorException(
            `Unsupported billing frequency "${subscription.billing}"`,
          );
      }

      totals.set(
        subscription.currency,
        (totals.get(subscription.currency) ?? 0) + monthlyAmount,
      );
    }

    return Array.from(totals, ([currency, monthlySpend]) => ({
      currency,
      monthlySpend: Number(monthlySpend.toFixed(2)),
    })).sort((a, b) => a.currency.localeCompare(b.currency));
  }

  async getCurrentMonthSpend(userId:string){
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const subscriptions = await this.subRepo
        .createQueryBuilder('sub')
        .innerJoin('sub.user', 'user')
        .where('user.id = :userId', {userId})
        .andWhere('sub.status = :status', {status:"active"})
        .andWhere('sub.renewalDate >= :start', { start: startOfMonth })
        .andWhere('sub.renewalDate < :end', { end: endOfMonth })
        .getMany()

    const total = subscriptions.reduce((sum, sub) => sum+Number(sub),0)
    return total
  }

  async search(query?: string): Promise<Subscription[]> {
    const term = query?.trim();
    if (!term || ['undefined', 'null'].includes(term.toLowerCase())) {
      return this.findAll();
    }

    return this.subRepo
      .createQueryBuilder('sub')
      .where(
        '(sub.name ILIKE :term OR sub.category ILIKE :term OR sub.plan ILIKE :term)',
        { term: `%${term}%` },
      )
      .orderBy('sub.startDate', 'DESC')
      .getMany();
  }

  async upcomingSub(userId: string): Promise<Subscription[]> {
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return this.subRepo
      .createQueryBuilder('sub')
      .innerJoin('sub.user', 'user')
      .where('user.id = :userId', { userId })
      .andWhere('sub.status = :status', { status: 'active' })
      .andWhere('sub.renewalDate >= :now', { now })
      .andWhere('sub.renewalDate <= :sevenDaysFromNow', {
        sevenDaysFromNow,
      })
      .orderBy('sub.renewalDate', 'ASC')
      .getMany();
  }

  findAll() {
    return this.subRepo.find({order:{startDate:"DESC"}});
  }

  findOne(id: string) {
    return this.subRepo.findOneBy({id});
  }

 async  update(id: string, dto: UpdateSubscriptionDto) {

      const changes: Partial<Subscription> = {}
      const textFields = [
        'name',
        'plan',
        'category',
        'currency',
        'billing',
        'color',
      ] as const;

      for (const field of textFields) {
        const value = dto[field];
        if (value === undefined) continue; // Not included in this PATCH

        const trimmed = value.trim();
        if (!trimmed) {
          throw new BadRequestException(`${field} cannot be empty`);
        }

        changes[field] = trimmed;
      }

      if (dto.price !== undefined) changes.price = dto.price;
      if (dto.startDate !== undefined) changes.startDate = dto.startDate;
      if (dto.renewalDate !== undefined) changes.renewalDate = dto.renewalDate;

      await this.subRepo.update(id, changes);
      return this.findOne(id);
  }

  remove(id: string) {
    return this.subRepo.delete(id);
  }
}
