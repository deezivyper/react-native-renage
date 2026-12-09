import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SubscriptionService } from './subscription.service';
import { Subscription } from './entities/subscription.entity';

describe('SubscriptionService', () => {
  let service: SubscriptionService;
  let queryBuilder: {
    select: jest.Mock;
    innerJoin: jest.Mock;
    where: jest.Mock;
    andWhere: jest.Mock;
    getMany: jest.Mock;
  };

  beforeEach(async () => {
    queryBuilder = {
      select: jest.fn().mockReturnThis(),
      innerJoin: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionService,
        {
          provide: getRepositoryToken(Subscription),
          useValue: { createQueryBuilder: () => queryBuilder },
        },
      ],
    }).compile();

    service = module.get<SubscriptionService>(SubscriptionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('calculates monthly spend per currency for the requested user', async () => {
    queryBuilder.getMany.mockResolvedValue([
      { name: 'Annual plan', price: '120', currency: 'USD', billing: 'Yearly' },
      { name: 'Monthly plan', price: '15', currency: 'USD', billing: 'Monthly' },
      { name: 'Euro plan', price: '30', currency: 'EUR', billing: 'Monthly' },
    ]);

    await expect(service.monthlySpend('user-1')).resolves.toEqual([
      { currency: 'EUR', monthlySpend: 30 },
      { currency: 'USD', monthlySpend: 25 },
    ]);
    expect(queryBuilder.where).toHaveBeenCalledWith('user.id = :userId', {
      userId: 'user-1',
    });
    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'sub.status = :status',
      { status: 'active' },
    );
  });
});
