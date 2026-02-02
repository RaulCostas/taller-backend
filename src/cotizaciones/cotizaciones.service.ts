import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cotizacion } from './entities/cotizacion.entity';
import { CreateCotizacionDto } from './dto/create-cotizacion.dto';
import { UpdateCotizacionDto } from './dto/update-cotizacion.dto';
import { DetalleCotizacion } from './entities/detalle-cotizacion.entity';

@Injectable()
export class CotizacionesService {
    constructor(
        @InjectRepository(Cotizacion)
        private repo: Repository<Cotizacion>,
        @InjectRepository(DetalleCotizacion)
        private detalleRepo: Repository<DetalleCotizacion>,
    ) { }

    async create(createDto: CreateCotizacionDto) {
        const { detalles, ...cotizacionData } = createDto;

        const nuevaCotizacion = this.repo.create({
            ...cotizacionData,
            marca_auto: { id: createDto.idmarca_auto } as any,
            tipo_vehiculo: { id: createDto.idtipo_vehiculo } as any,
            usuario: { id: createDto.idusuario } as any,
        });

        if (detalles && detalles.length > 0) {
            nuevaCotizacion.detalles = detalles.map(d => this.detalleRepo.create(d));
        }

        return this.repo.save(nuevaCotizacion);
    }

    async findAll() {
        return this.repo.find({
            order: { id: 'DESC' },
            relations: ['detalles']
        });
    }

    async findOne(id: number) {
        return this.repo.findOne({
            where: { id },
            relations: ['detalles']
        });
    }

    async update(id: number, updateDto: UpdateCotizacionDto) {
        const { detalles, ...cotizacionData } = updateDto;

        // 1. Fetch existing cotizacion
        const existing = await this.repo.findOne({ where: { id }, relations: ['detalles'] });
        if (!existing) {
            throw new Error('Cotización no encontrada');
        }

        // 2. Map relations explicitly
        const updatedEntity = this.repo.merge(existing, cotizacionData);

        if (cotizacionData.idmarca_auto) updatedEntity.marca_auto = { id: cotizacionData.idmarca_auto } as any;
        if (cotizacionData.idtipo_vehiculo) updatedEntity.tipo_vehiculo = { id: cotizacionData.idtipo_vehiculo } as any;
        if (cotizacionData.idusuario) updatedEntity.usuario = { id: cotizacionData.idusuario } as any;

        // Handle nullable FKs
        if (cotizacionData.idseguro) updatedEntity.seguro = { id: cotizacionData.idseguro } as any;
        else if (cotizacionData.idseguro === null) updatedEntity.seguro = null as any;

        if (cotizacionData.idinspector) updatedEntity.inspector = { id: cotizacionData.idinspector } as any;
        else if (cotizacionData.idinspector === null) updatedEntity.inspector = null as any;

        // 3. Handle Details (Delete old, Insert new)
        if (detalles) {
            // Remove existing details from DB
            if (existing.detalles && existing.detalles.length > 0) {
                await this.detalleRepo.remove(existing.detalles);
            }
            // Assign new details with proper relation mapping
            updatedEntity.detalles = detalles.map(d => {
                const newDetalle = this.detalleRepo.create(d);
                if (d.idprecio_taller) newDetalle.precio_taller = { id: d.idprecio_taller } as any;
                if (d.idprecio_seguro) newDetalle.precio_seguro = { id: d.idprecio_seguro } as any;
                return newDetalle;
            });
        }

        // 4. Save (cascade will handle new details)
        return this.repo.save(updatedEntity);
    }

    async remove(id: number) {
        // Soft delete or hard delete? Usually hard delete for cotizaciones or status change
        // Based on OrdenTrabajo, we might want to just set state to 'inactivo'
        return this.repo.update(id, { estado: 'inactivo' });
    }
}
