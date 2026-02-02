import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTrabajoAsignadoDto } from './dto/create-trabajo-asignado.dto';
import { UpdateTrabajoAsignadoDto } from './dto/update-trabajo-asignado.dto';
import { TrabajoAsignado } from './entities/trabajo-asignado.entity';

@Injectable()
export class TrabajosAsignadosService {
    constructor(
        @InjectRepository(TrabajoAsignado)
        private trabajosAsignadosRepository: Repository<TrabajoAsignado>,
    ) { }

    async create(createTrabajoAsignadoDto: CreateTrabajoAsignadoDto): Promise<TrabajoAsignado> {
        const { iddetalle_orden_trabajo, idpersonal, ...rest } = createTrabajoAsignadoDto;
        const trabajo = this.trabajosAsignadosRepository.create({
            ...rest,
            detalle_orden_trabajo: { id: +iddetalle_orden_trabajo } as any,
            personal: { id: +idpersonal } as any,
        });
        const saved = await this.trabajosAsignadosRepository.save(trabajo);

        // Fetch with relations to return complete object
        const result = await this.trabajosAsignadosRepository.findOne({
            where: { id: saved.id },
            relations: ['detalle_orden_trabajo', 'personal'],
        });

        if (!result) {
            throw new Error('Failed to retrieve created trabajo asignado');
        }

        return result;
    }

    async findAll(): Promise<TrabajoAsignado[]> {
        return await this.trabajosAsignadosRepository.find({
            relations: ['detalle_orden_trabajo', 'personal'],
        });
    }

    async findByDetalle(idDetalle: number): Promise<TrabajoAsignado | null> {
        return await this.trabajosAsignadosRepository.findOne({
            where: { iddetalle_orden_trabajo: idDetalle } as any,
            relations: ['detalle_orden_trabajo', 'personal'],
        });
    }

    async findOne(id: number): Promise<TrabajoAsignado | null> {
        return await this.trabajosAsignadosRepository.findOne({
            where: { id },
            relations: ['detalle_orden_trabajo', 'personal'],
        });
    }

    async update(id: number, updateTrabajoAsignadoDto: UpdateTrabajoAsignadoDto): Promise<TrabajoAsignado | null> {
        const updateData: any = { ...updateTrabajoAsignadoDto };

        if (updateTrabajoAsignadoDto.iddetalle_orden_trabajo) {
            updateData.detalle_orden_trabajo = { id: +updateTrabajoAsignadoDto.iddetalle_orden_trabajo };
            delete updateData.iddetalle_orden_trabajo;
        }

        if (updateTrabajoAsignadoDto.idpersonal) {
            updateData.personal = { id: +updateTrabajoAsignadoDto.idpersonal };
            delete updateData.idpersonal;
        }

        await this.trabajosAsignadosRepository.update(id, updateData);

        // Fetch with relations to return complete object
        return await this.trabajosAsignadosRepository.findOne({
            where: { id },
            relations: ['detalle_orden_trabajo', 'personal'],
        });
    }

    async findByFilter(filters: any): Promise<TrabajoAsignado[]> {
        const { personalId, fechaInicio, fechaFin, terminado } = filters;
        const query = this.trabajosAsignadosRepository.createQueryBuilder('trabajo')
            .leftJoinAndSelect('trabajo.detalle_orden_trabajo', 'detalle')
            .leftJoinAndSelect('detalle.orden_trabajo', 'orden')
            .leftJoinAndSelect('orden.marca_auto', 'marca')
            .leftJoinAndSelect('trabajo.personal', 'personal')
            .leftJoinAndSelect('trabajo.pago_trabajo', 'pago');

        if (personalId) {
            query.andWhere('personal.id = :personalId', { personalId });
        }

        if (fechaInicio) {
            query.andWhere('orden.fecha_registro >= :fechaInicio', { fechaInicio });
        }

        if (fechaFin) {
            query.andWhere('orden.fecha_registro <= :fechaFin', { fechaFin: `${fechaFin} 23:59:59` });
        }

        if (terminado !== undefined) {
            if (terminado === 'true') {
                query.andWhere('trabajo.fecha_entrega IS NOT NULL');
            } else {
                query.andWhere('trabajo.fecha_entrega IS NULL');
            }
        }

        return await query.getMany();
    }

    async remove(id: number): Promise<void> {
        await this.trabajosAsignadosRepository.delete(id);
    }
}
