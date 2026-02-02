import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInventarioVehiculoDto } from './dto/create-inventario-vehiculo.dto';
import { UpdateInventarioVehiculoDto } from './dto/update-inventario-vehiculo.dto';
import { InventarioVehiculo } from './entities/inventario-vehiculo.entity';

@Injectable()
export class InventarioVehiculoService {
  constructor(
    @InjectRepository(InventarioVehiculo)
    private readonly repo: Repository<InventarioVehiculo>,
  ) { }

  async create(createDto: CreateInventarioVehiculoDto) {
    // Check if exists for this order
    const existing = await this.repo.findOne({ where: { id_orden_trabajo: createDto.id_orden_trabajo } });
    if (existing) {
      return this.update(existing.id, createDto);
    }
    const item = this.repo.create(createDto);
    return this.repo.save(item);
  }

  findAll() {
    return this.repo.find();
  }

  findOne(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  async findByOrden(idOrden: number) {
    return this.repo.findOne({ where: { id_orden_trabajo: idOrden } });
  }

  async update(id: number, updateDto: UpdateInventarioVehiculoDto) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new Error('Inventario no encontrado');

    // Merge JSON fields manually or let TypeORM handle it if configured correctly
    // With simple-json, we should probably update the whole object or merge properties if needed. 
    // For simplicity, we overwrite the sections if provided.
    const updated = this.repo.merge(item, updateDto);
    return this.repo.save(updated);
  }

  remove(id: number) {
    return this.repo.delete(id);
  }
}
