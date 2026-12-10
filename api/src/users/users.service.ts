import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDTO } from './dto/update-profile.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
    constructor(
      @InjectRepository(User)
      private userRepo: Repository<User>
    ){}


  async create(dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase()
    const existingUser = await this.userRepo.findOneBy({email})
    if(existingUser?.isEmailVerified) throw new ConflictException('User already exists')
    
    try{
      const pass = await bcrypt.hash(dto.password, 12)
      const user = existingUser?  await this.userRepo.save({...existingUser,
        email,
        name:dto.name, password: pass
      })
      :
       await this.userRepo.save(this.userRepo.create({...dto,email,password:pass}))
      return user
    } catch(err){
      console.log(err)
      if ((err as { code?: string }).code === '23505') { // Postgres unique violation
        throw new ConflictException('Please try again');
      }
      throw new InternalServerErrorException('Unable to proceed further at the moment')
    }
    
  }

  findAll() {
    return this.userRepo.find({order:{createdAt:"DESC"}});
  }

  findOne(id: string) {
    return this.userRepo.findOneBy({id});
  }

  findOneByEmail(email:string){
    return this.userRepo.findOneBy({email})
  }

  async findProfile(id:string):Promise<Pick<User, 'id'| 'name' | 'email'>>{
      const user = await this.userRepo.findOne({
        where: {id},
        select: {
          id:true,
          email:true,
          name: true
        }
      })
      if(!user) throw new NotFoundException('User not found')

      return {
          id: user.id,
          name: user.name,
          email: user.email,
      }
  }

  async update(id: string, dto: UpdateProfileDTO) {
    const name = dto.name?.trim()
    if(!name) throw new BadRequestException('Name cannot be empty')

    
    const changes: Partial<User> = {name}
    if(dto.password){
      const password = await bcrypt.hash(dto.password, 12)
      changes.password = password
    }

    const updatedResult = await this.userRepo.update(id,changes)

    if(!updatedResult.affected) throw new NotFoundException('User not found')

    return this.findProfile(id)
  }

  remove(id: string) {
    return this.userRepo.delete(id);
  }
}
