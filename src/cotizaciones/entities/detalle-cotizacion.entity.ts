import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Cotizacion } from './cotizacion.entity';
import { PrecioTaller } from '../../precios-taller/entities/precio-taller.entity';
import { PrecioSeguro } from '../../precios-seguros/entities/precio-seguro.entity';

@Entity('detalle_cotizacion')
export class DetalleCotizacion {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Cotizacion, (cotizacion) => cotizacion.detalles, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'idcotizacion' })
    cotizacion: Cotizacion;

    @ManyToOne(() => PrecioTaller, { eager: true, nullable: true })
    @JoinColumn({ name: 'idprecio_taller' })
    precio_taller: PrecioTaller;

    @ManyToOne(() => PrecioSeguro, { eager: true, nullable: true })
    @JoinColumn({ name: 'idprecio_seguro' })
    precio_seguro: PrecioSeguro;

    @Column('int', { default: 1 })
    cantidad: number;

    @Column('decimal', { precision: 12, scale: 2 })
    precio_unitario: number;

    @Column('decimal', { precision: 12, scale: 2 })
    total: number;

    @Column('text', { nullable: true })
    observaciones: string;

    @Column('text', { nullable: true })
    nivel: string;

    @Column('json', { nullable: true })
    imagenes: string[];

    @Column('text', { nullable: true })
    detalle: string;
}
