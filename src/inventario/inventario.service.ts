import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventario } from './entities/inventario.entity';
import { CreateInventarioDto } from './dto/create-inventario.dto';
import { UpdateInventarioDto } from './dto/update-inventario.dto';

@Injectable()
export class InventarioService {
    constructor(
        @InjectRepository(Inventario)
        private inventarioRepository: Repository<Inventario>,
    ) { }

    create(createInventarioDto: CreateInventarioDto) {
        const nuevo = this.inventarioRepository.create(createInventarioDto);
        return this.inventarioRepository.save(nuevo);
    }

    findAll() {
        return this.inventarioRepository.find({
            order: {
                descripcion: 'ASC',
            },
        });
    }

    async searchByDescription(searchTerm: string) {
        return this.inventarioRepository
            .createQueryBuilder('inventario')
            .leftJoinAndSelect('inventario.unidad_medida', 'unidad_medida')
            .leftJoinAndSelect('inventario.grupo_inventario', 'grupo_inventario')
            .where('LOWER(inventario.descripcion) LIKE LOWER(:searchTerm)', {
                searchTerm: `%${searchTerm}%`
            })
            .andWhere('inventario.estado = :estado', { estado: 'activo' })
            .getMany();
    }

    async findOne(id: number) {
        const inventario = await this.inventarioRepository.findOne({ where: { id } });
        if (!inventario) {
            throw new NotFoundException(`Registro de inventario con ID ${id} no encontrado`);
        }
        return inventario;
    }

    async update(id: number, updateInventarioDto: UpdateInventarioDto) {
        const inventario = await this.findOne(id);
        this.inventarioRepository.merge(inventario, updateInventarioDto);
        return this.inventarioRepository.save(inventario);
    }

    async remove(id: number) {
        const inventario = await this.findOne(id);
        // Soft delete logic: change status to 'inactivo' or delete
        // If requirement implies deleting:
        return this.inventarioRepository.remove(inventario);
    }
}
