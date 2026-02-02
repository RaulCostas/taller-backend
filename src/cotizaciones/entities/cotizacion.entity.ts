import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { DetalleCotizacion } from './detalle-cotizacion.entity';
import { MarcaAuto } from '../../marca-auto/entities/marca-auto.entity';
import { TipoVehiculo } from '../../tipos-vehiculos/entities/tipo-vehiculo.entity';
import { Seguro } from '../../seguros/entities/seguro.entity';
import { Inspector } from '../../inspectores/entities/inspector.entity';

@Entity('cotizaciones')
export class Cotizacion {
    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn()
    fecha_registro: Date;

    @Column('text')
    cliente: string;

    @Column('text', { nullable: true })
    direccion: string;

    @Column('text', { nullable: true })
    celular: string;

    @Column('text', { nullable: true })
    nit: string;

    @Column('text')
    correo: string;

    @Column('text', { default: 'Particular' })
    particular_seguro: string; // 'Particular' | 'Seguro'

    @ManyToOne(() => Seguro, { eager: true, nullable: true })
    @JoinColumn({ name: 'idseguro' })
    seguro: Seguro;

    @Column('int', { nullable: true })
    idseguro: number;

    @ManyToOne(() => Inspector, { eager: true, nullable: true })
    @JoinColumn({ name: 'idinspector' })
    inspector: Inspector;

    @Column('int', { nullable: true })
    idinspector: number;

    @ManyToOne(() => MarcaAuto, { eager: true })
    @JoinColumn({ name: 'idmarca_auto' })
    marca_auto: MarcaAuto;

    @Column('int')
    idmarca_auto: number;

    @Column('text')
    modelo: string;

    @Column('text', { nullable: true })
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

    @ManyToOne(() => User, { eager: true })
    @JoinColumn({ name: 'idusuario' })
    usuario: User;

    @Column('text', { default: 'activo' })
    estado: string;

    @OneToMany(() => DetalleCotizacion, (detalle) => detalle.cotizacion, { cascade: true })
    detalles: DetalleCotizacion[];
}
