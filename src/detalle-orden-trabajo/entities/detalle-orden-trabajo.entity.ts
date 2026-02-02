import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { OrdenTrabajo } from '../../ordenes-trabajo/entities/orden-trabajo.entity';
import { PrecioTaller } from '../../precios-taller/entities/precio-taller.entity';
import { PrecioSeguro } from '../../precios-seguros/entities/precio-seguro.entity';
import { SeguimientoRepuesto } from '../../seguimiento-repuesto/entities/seguimiento-repuesto.entity';

@Entity('detalle_orden_trabajo')
export class DetalleOrdenTrabajo {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => OrdenTrabajo, { eager: true })
    @JoinColumn({ name: 'idorden_trabajo' })
    orden_trabajo: OrdenTrabajo;

    @ManyToOne(() => PrecioTaller, { eager: true, nullable: true })
    @JoinColumn({ name: 'idprecio_taller' })
    precio_taller: PrecioTaller;

    @ManyToOne(() => PrecioSeguro, { eager: true, nullable: true })
    @JoinColumn({ name: 'idprecio_seguro' })
    precio_seguro: PrecioSeguro;

    @OneToOne(() => SeguimientoRepuesto, (seguimiento) => seguimiento.detalle_orden_trabajo)
    seguimiento: SeguimientoRepuesto;

    @Column('int', { default: 1 })
    cantidad: number;

    @Column('decimal', { precision: 12, scale: 2 })
    precio_unitario: number;

    @Column('decimal', { precision: 12, scale: 2 })
    total: number;

    @Column('text', { nullable: true })
    nivel: string;

    @Column('text', { nullable: true })
    observaciones: string;

    @Column('json', { nullable: true })
    imagenes: string[];

    @Column('text', { nullable: true })
    detalle: string;
}
