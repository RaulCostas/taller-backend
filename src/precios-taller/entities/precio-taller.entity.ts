import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CategoriaServicio } from '../../categoria-servicio/entities/categoria-servicio.entity';

@Entity('precios_taller')
export class PrecioTaller {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => CategoriaServicio, { eager: true })
    @JoinColumn({ name: 'idcategoria_servicio' })
    categoria: CategoriaServicio;

    @Column('text')
    detalle: string;

    @Column('decimal', { precision: 12, scale: 2, default: 0 })
    precio: number;

    @Column('text', { default: 'activo' })
    estado: string;
}
