import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePrecioTallerDto } from './dto/create-precio-taller.dto';
import { UpdatePrecioTallerDto } from './dto/update-precio-taller.dto';
import { PrecioTaller } from './entities/precio-taller.entity';

@Injectable()
export class PreciosTallerService {
    constructor(
        @InjectRepository(PrecioTaller)
        private preciosTallerRepository: Repository<PrecioTaller>,
    ) { }

    async create(createPrecioTallerDto: CreatePrecioTallerDto): Promise<PrecioTaller> {
        const precio = this.preciosTallerRepository.create({
            ...createPrecioTallerDto,
            categoria: { id: +createPrecioTallerDto.idcategoria_servicio } as any,
        });
        return await this.preciosTallerRepository.save(precio);
    }

    async findAll(): Promise<PrecioTaller[]> {
        return await this.preciosTallerRepository.find({
            order: { detalle: 'ASC' },
        });
    }

    async findOne(id: string): Promise<PrecioTaller | null> {
        return await this.preciosTallerRepository.findOne({ where: { id: +id } });
    }

    async update(id: string, updatePrecioTallerDto: UpdatePrecioTallerDto): Promise<PrecioTaller | null> {
        const updateData: any = { ...updatePrecioTallerDto };
        if (updatePrecioTallerDto.idcategoria_servicio) {
            updateData.categoria = { id: +updatePrecioTallerDto.idcategoria_servicio };
            delete updateData.idcategoria_servicio;
        }
        await this.preciosTallerRepository.update(+id, updateData);
        return this.findOne(id);
    }

    async remove(id: string): Promise<void> {
        await this.preciosTallerRepository.update(+id, { estado: 'inactivo' });
    }

    async reactivate(id: string): Promise<void> {
        await this.preciosTallerRepository.update(+id, { estado: 'activo' });
    }
}
