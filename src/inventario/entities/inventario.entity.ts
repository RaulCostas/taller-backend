import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { UnidadMedida } from '../../unidad-medida/entities/unidad-medida.entity';
import { GrupoInventario } from '../../grupo-inventario/entities/grupo-inventario.entity';

@Entity('inventario')
export class Inventario {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    descripcion: string;

    @Column('float')
    cantidad_existente: number;

    @Column('float')
    stock_minimo: number;

    @Column({ default: 'activo' })
    estado: string;

    @ManyToOne(() => UnidadMedida, { eager: true })
    @JoinColumn({ name: 'idunidad_medida' })
    unidad_medida: UnidadMedida;

    @Column({ nullable: true })
    idunidad_medida: string;

    @ManyToOne(() => GrupoInventario, { eager: true })
    @JoinColumn({ name: 'id_grupo_inventario' })
    grupo_inventario: GrupoInventario;

    @Column({ nullable: true })
    id_grupo_inventario: string;
}
