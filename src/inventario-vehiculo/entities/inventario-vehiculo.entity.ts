import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { OrdenTrabajo } from '../../ordenes-trabajo/entities/orden-trabajo.entity';

@Entity('inventario_vehiculo')
export class InventarioVehiculo {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => OrdenTrabajo)
    @JoinColumn({ name: 'id_orden_trabajo' })
    orden_trabajo: OrdenTrabajo;

    @Column({ name: 'id_orden_trabajo' })
    id_orden_trabajo: number;

    @Column('simple-json', { nullable: true })
    exterior: Record<string, string>; // e.g., { parabrisas: 'compl', ... }

    @Column('simple-json', { nullable: true })
    interior: Record<string, string>;

    @Column('simple-json', { nullable: true })
    bajo_capo: Record<string, string>;

    @Column('simple-json', { nullable: true })
    accesorios: Record<string, string>; // e.g., { triangulo: 'si', ... }

    @Column({ type: 'text', nullable: true })
    observaciones: string;
}
