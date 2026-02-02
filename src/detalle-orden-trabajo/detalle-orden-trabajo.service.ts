import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateDetalleOrdenTrabajoDto } from './dto/create-detalle-orden-trabajo.dto';
import { UpdateDetalleOrdenTrabajoDto } from './dto/update-detalle-orden-trabajo.dto';
import { DetalleOrdenTrabajo } from './entities/detalle-orden-trabajo.entity';
import { OrdenesTrabajoService } from '../ordenes-trabajo/ordenes-trabajo.service';

@Injectable()
export class DetalleOrdenTrabajoService {
    constructor(
        @InjectRepository(DetalleOrdenTrabajo)
        private detalleOrdenTrabajoRepository: Repository<DetalleOrdenTrabajo>,
        @Inject(forwardRef(() => OrdenesTrabajoService))
        private ordenesTrabajoService: OrdenesTrabajoService,
    ) { }

    async create(createDetalleOrdenTrabajoDto: CreateDetalleOrdenTrabajoDto): Promise<DetalleOrdenTrabajo> {
        const detalle = this.detalleOrdenTrabajoRepository.create({
            ...createDetalleOrdenTrabajoDto,
            orden_trabajo: { id: createDetalleOrdenTrabajoDto.idorden_trabajo } as any,
            precio_taller: createDetalleOrdenTrabajoDto.idprecio_taller ? { id: createDetalleOrdenTrabajoDto.idprecio_taller } as any : null,
            precio_seguro: createDetalleOrdenTrabajoDto.idprecio_seguro ? { id: createDetalleOrdenTrabajoDto.idprecio_seguro } as any : null,
        });
        const saved = await this.detalleOrdenTrabajoRepository.save(detalle);
        await this.ordenesTrabajoService.updateTotal(createDetalleOrdenTrabajoDto.idorden_trabajo);
        return saved;
    }

    async findAll(): Promise<DetalleOrdenTrabajo[]> {
        return await this.detalleOrdenTrabajoRepository.find({
            order: { id: 'DESC' },
        });
    }

    async findByOrden(idorden: number): Promise<DetalleOrdenTrabajo[]> {
        return await this.detalleOrdenTrabajoRepository.find({
            where: { orden_trabajo: { id: idorden } },
            relations: ['seguimiento'],
            order: { id: 'ASC' },
        });
    }

    async findOne(id: number): Promise<DetalleOrdenTrabajo | null> {
        return await this.detalleOrdenTrabajoRepository.findOne({ where: { id }, relations: ['orden_trabajo'] });
    }

    async update(id: number, updateDetalleOrdenTrabajoDto: UpdateDetalleOrdenTrabajoDto): Promise<DetalleOrdenTrabajo | null> {
        const existingDetalle = await this.findOne(id);
        if (!existingDetalle) return null;

        const updateData: any = { ...updateDetalleOrdenTrabajoDto };

        if (updateDetalleOrdenTrabajoDto.idorden_trabajo) {
            updateData.orden_trabajo = { id: updateDetalleOrdenTrabajoDto.idorden_trabajo };
            delete updateData.idorden_trabajo;
        }
        if (updateDetalleOrdenTrabajoDto.idprecio_taller !== undefined) {
            updateData.precio_taller = updateDetalleOrdenTrabajoDto.idprecio_taller ? { id: updateDetalleOrdenTrabajoDto.idprecio_taller } : null;
            delete updateData.idprecio_taller;
        }
        if (updateDetalleOrdenTrabajoDto.idprecio_seguro !== undefined) {
            updateData.precio_seguro = updateDetalleOrdenTrabajoDto.idprecio_seguro ? { id: updateDetalleOrdenTrabajoDto.idprecio_seguro } : null;
            delete updateData.idprecio_seguro;
        }

        await this.detalleOrdenTrabajoRepository.update(id, updateData);

        await this.ordenesTrabajoService.updateTotal(existingDetalle.orden_trabajo.id);
        if (updateDetalleOrdenTrabajoDto.idorden_trabajo && updateDetalleOrdenTrabajoDto.idorden_trabajo !== existingDetalle.orden_trabajo.id) {
            await this.ordenesTrabajoService.updateTotal(updateDetalleOrdenTrabajoDto.idorden_trabajo);
        }

        return this.findOne(id);
    }

    async remove(id: number): Promise<void> {
        const detalle = await this.findOne(id);
        if (detalle) {
            await this.detalleOrdenTrabajoRepository.delete(id);
            if (detalle.orden_trabajo) {
                await this.ordenesTrabajoService.updateTotal(detalle.orden_trabajo.id);
            }
        }
    }

    // Reactivate removed as logic is now hard delete
    // DeleteHard removed as it is now redundant with remove
}
