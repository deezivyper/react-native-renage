import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../users/entities/user.entity';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { SubscriptionService } from './subscription.service';

interface AuthenticatedRequest {
  user: User;
}

@Controller('subscriptions')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateSubscriptionDto, @Req() req: AuthenticatedRequest) {
    return this.subscriptionService.create(dto, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('monthly-spend')
  monthlySpend(@Req() req: AuthenticatedRequest) {
    return this.subscriptionService.monthlySpend(req.user.id);
  }

  @Get('search')
  search(@Query('q') query?: string) {
    return this.subscriptionService.search(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get('upcoming')
  upcomingSub(@Req() req: AuthenticatedRequest) {
    return this.subscriptionService.upcomingSub(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('month-expense')
  monthSpend(@Req() req: AuthenticatedRequest){
    return this.subscriptionService.getCurrentMonthSpend(req.user.id)
  }
 
  @Get()
  findAll() {
    return this.subscriptionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.subscriptionService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSubscriptionDto: UpdateSubscriptionDto) {
    return this.subscriptionService.update(id, updateSubscriptionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.subscriptionService.remove(id);
  }
}
