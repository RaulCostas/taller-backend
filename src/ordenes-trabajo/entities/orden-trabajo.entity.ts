import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { Seguro } from '../../seguros/entities/seguro.entity';
import { Inspector } from '../../inspectores/entities/inspector.entity';
import { MarcaAuto } from '../../marca-auto/entities/marca-auto.entity';
import { TipoVehiculo } from '../../tipos-vehiculos/entities/tipo-vehiculo.entity';
import { User } from '../../users/entities/user.entity';

@Entity('ordenes_trabajo')
export class OrdenTrabajo {
    @PrimaryGeneratedColumn()
    id: number;

    @Column('text')
    particular_seguro: string; // 'Particular' | 'Seguro'

    @CreateDateColumn()
    fecha_registro: Date;

    @Column('timestamp', { nullable: true })
    fecha_inicio: Date;

    @Column('timestamp', { nullable: true })
    fecha_fin: Date;

    @Column('text')
    cliente: string;

    @Column('text', { nullable: true })
    direccion: string;

    @Column('text', { nullable: true })
    celular: string;

    @Column('text', { nullable: true })
    nit: string;

    @Column('text', { nullable: true })
    correo: string;

    @ManyToOne(() => Seguro, { eager: true, nullable: true })
    @JoinColumn({ name: 'idseguro' })
    seguro: Seguro;

    @ManyToOne(() => Inspector, { eager: true, nullable: true })
    @JoinColumn({ name: 'idinspector' })
    inspector: Inspector;

    @ManyToOne(() => MarcaAuto, { eager: true })
    @JoinColumn({ name: 'idmarca_auto' })
    marca_auto: MarcaAuto;

    @Column('int')
    idmarca_auto: number;

    @Column('text')
    modelo: string;

    @Column('text')
    placa: string;

    @Column('text', { nullable: true })
    color: string;

    @Column('int', { nullable: true })
    anio: number;

    @ManyToOne(() => TipoVehiculo, { eager: true })
    @JoinColumn({ name: 'idtipo_vehiculo' })
    tipo_vehiculo: TipoVehiculo;

    @Column('text', { nullable: true })
    motor: string;

    @Column('text', { nullable: true })
    chasis: string;

    @Column('decimal', { precision: 10, scale: 2, nullable: true })
    km_ingreso: number;

    @Column('decimal', { precision: 10, scale: 2, nullable: true })
    km_egreso: number;

    @Column('text', { nullable: true })
    codigo_pintura: string;

    @Column('int', { nullable: true })
    plazo_entrega: number;

    @Column('text')
    moneda: string; // 'Bolivianos' | 'Dólares'

    @Column('decimal', { precision: 12, scale: 2, default: 0 })
    sub_total: number;

    @Column('decimal', { precision: 12, scale: 2, default: 0 })
    descuento: number;

    @Column('decimal', { precision: 12, scale: 2, default: 0 })
    total: number;

    @Column('text', { nullable: true })
    observaciones: string;

    @Column('boolean', { default: false })
    facturado: boolean;

    @Column('boolean', { default: false })
    cancelado: boolean;

    @ManyToOne(() => User, { eager: true })
    @JoinColumn({ name: 'idusuario' })
    usuario: User;

    @Column('text', { default: 'activo' })
    estado: string;
}
