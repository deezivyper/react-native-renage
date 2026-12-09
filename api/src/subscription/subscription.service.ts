import { BadRequestException, Injectable } from '@nestjs/common';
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

  create(dto: CreateSubscriptionDto) {
    return this.subRepo.save(this.subRepo.create(dto));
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

  async upcomingSub(): Promise<Subscription[]>{
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return this.subRepo
      .createQueryBuilder('sub')
      .where('sub.status = :status', { status: 'active' })
      .andWhere('sub.renewalDate > :now', { now })
      .andWhere('sub.renewalDate > :sevenDaysFromNow', { sevenDaysFromNow })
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
