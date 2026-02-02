import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrdenTrabajoDto } from './dto/create-orden-trabajo.dto';
import { UpdateOrdenTrabajoDto } from './dto/update-orden-trabajo.dto';
import { OrdenTrabajo } from './entities/orden-trabajo.entity';
import { DetalleOrdenTrabajo } from '../detalle-orden-trabajo/entities/detalle-orden-trabajo.entity';

@Injectable()
export class OrdenesTrabajoService {
    constructor(
        @InjectRepository(OrdenTrabajo)
        private ordenesTrabajoRepository: Repository<OrdenTrabajo>,
    ) { }

    async create(createOrdenTrabajoDto: CreateOrdenTrabajoDto): Promise<OrdenTrabajo> {
        const { detalles, ...ordenData } = createOrdenTrabajoDto;

        return await this.ordenesTrabajoRepository.manager.transaction(async (transactionalEntityManager) => {
            // 1. Create Orden
            const orden = transactionalEntityManager.create(OrdenTrabajo, {
                ...ordenData,
                seguro: ordenData.idseguro ? { id: +ordenData.idseguro } as any : null,
                inspector: ordenData.idinspector ? { id: +ordenData.idinspector } as any : null,
                marca_auto: { id: +ordenData.idmarca_auto } as any,
                tipo_vehiculo: { id: +ordenData.idtipo_vehiculo } as any,
                usuario: { id: +ordenData.idusuario } as any,
            });
            const savedOrden = await transactionalEntityManager.save(orden);

            // 2. Create Detalles if any
            if (detalles && detalles.length > 0) {
                const detallesEntities = detalles.map(d => {
                    return transactionalEntityManager.create(DetalleOrdenTrabajo, {
                        ...d,
                        idorden_trabajo: savedOrden.id,
                        orden_trabajo: savedOrden,
                        precio_taller: d.idprecio_taller ? { id: +d.idprecio_taller } as any : null,
                        precio_seguro: d.idprecio_seguro ? { id: +d.idprecio_seguro } as any : null
                    });
                });
                await transactionalEntityManager.save(detallesEntities);
            }

            return savedOrden;
        });
    }

    async findAll(): Promise<OrdenTrabajo[]> {
        return await this.ordenesTrabajoRepository.find({
            order: { fecha_registro: 'DESC' },
        });
    }

    async findOne(id: number): Promise<OrdenTrabajo | null> {
        return await this.ordenesTrabajoRepository.findOne({ where: { id } });
    }

    async findByPlaca(placa: string): Promise<OrdenTrabajo | null> {
        return await this.ordenesTrabajoRepository.findOne({
            where: { placa: placa.toUpperCase() },
            relations: ['seguro', 'inspector', 'marca_auto', 'tipo_vehiculo', 'usuario'],
            order: { fecha_registro: 'DESC' }
        });
    }

    async update(id: number, updateOrdenTrabajoDto: UpdateOrdenTrabajoDto): Promise<OrdenTrabajo | null> {
        const {
            idseguro,
            idinspector,
            idmarca_auto,
            idtipo_vehiculo,
            idusuario,
            ...rest
        } = updateOrdenTrabajoDto;

        const updateData: any = { ...rest };

        if (idseguro !== undefined) {
            updateData.seguro = idseguro ? { id: +idseguro } : null;
        }
        if (idinspector !== undefined) {
            updateData.inspector = idinspector ? { id: +idinspector } : null;
        }
        if (idmarca_auto) {
            updateData.marca_auto = { id: +idmarca_auto };
        }
        if (idtipo_vehiculo) {
            updateData.tipo_vehiculo = { id: +idtipo_vehiculo };
        }
        if (idusuario) {
            updateData.usuario = { id: +idusuario };
        }

        await this.ordenesTrabajoRepository.update(id, updateData);
        return this.findOne(id);
    }

    async remove(id: number): Promise<void> {
        await this.ordenesTrabajoRepository.update(id, { estado: 'inactivo' });
    }

    async reactivate(id: number): Promise<void> {
        await this.ordenesTrabajoRepository.update(id, { estado: 'activo' });
    }

    async updateTotal(id: number): Promise<void> {
        const orden = await this.findOne(id);
        if (!orden) return;

        // Use query builder or direct repository access via manager to avoid circular dependency
        const result = await this.ordenesTrabajoRepository.manager
            .createQueryBuilder()
            .select('SUM(detalle.total)', 'sum')
            .from('detalle_orden_trabajo', 'detalle')
            .where('detalle.idorden_trabajo = :id', { id })

            .getRawOne();

        const subTotal = parseFloat(result.sum || '0');
        const total = subTotal - (Number(orden.descuento) || 0);

        await this.ordenesTrabajoRepository.update(id, {
            sub_total: subTotal,
            total: total > 0 ? total : 0
        });
    }
}
