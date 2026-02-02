import { Injectable } from '@nestjs/common';
import { CreateFaltaDto } from './dto/create-falta.dto';
import { UpdateFaltaDto } from './dto/update-falta.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Falta } from './entities/falta.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FaltasService {
    constructor(
        @InjectRepository(Falta)
        private faltaRepository: Repository<Falta>,
    ) { }

    create(createFaltaDto: CreateFaltaDto) {
        return this.faltaRepository.save(createFaltaDto);
    }

    findAll() {
        return this.faltaRepository.find({
            order: { fecha: 'DESC' },
            relations: ['personal', 'usuario']
        });
    }

    findOne(id: number) {
        return this.faltaRepository.findOne({
            where: { id },
            relations: ['personal', 'usuario']
        });
    }

    update(id: number, updateFaltaDto: UpdateFaltaDto) {
        return this.faltaRepository.update(id, updateFaltaDto);
    }

    remove(id: number) {
        return this.faltaRepository.delete(id);
    }
}
