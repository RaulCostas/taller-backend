import { IsNotEmpty, IsString, IsNumber, IsBoolean, IsOptional, IsIn, IsEmail, ValidateIf, Min, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateDetalleOrdenTrabajoDto } from '../../detalle-orden-trabajo/dto/create-detalle-orden-trabajo.dto';

export class CreateOrdenTrabajoDto {
    @IsNotEmpty()
    @IsString()
    @IsIn(['Particular', 'Seguro'])
    particular_seguro: string;

    @IsNotEmpty()
    @IsString()
    cliente: string;

    @IsOptional()
    @IsString()
    direccion?: string;

    @IsOptional()
    @IsString()
    celular?: string;

    @IsOptional()
    @IsString()
    nit?: string;

    @ValidateIf((o) => o.correo !== '' && o.correo !== null && o.correo !== undefined)
    @IsEmail()
    @IsOptional()
    correo?: string;

    @IsOptional()
    @IsNumber()
    idseguro?: number;

    @IsOptional()
    @IsNumber()
    idinspector?: number;

    @IsNotEmpty()
    @IsNumber()
    idmarca_auto: number;

    @IsNotEmpty()
    @IsString()
    modelo: string;

    @IsNotEmpty()
    @IsString()
    placa: string;

    @IsOptional()
    @IsString()
    color?: string;

    @IsOptional()
    @IsNumber()
    anio?: number;

    @IsNotEmpty()
    @IsNumber()
    idtipo_vehiculo: number;

    @IsOptional()
    @IsString()
    motor?: string;

    @IsOptional()
    @IsString()
    chasis?: string;

    @IsOptional()
    @IsNumber()
    km_ingreso?: number;

    @IsOptional()
    @IsNumber()
    km_egreso?: number;

    @IsOptional()
    @IsString()
    codigo_pintura?: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    plazo_entrega: number;

    @IsNotEmpty()
    @IsString()
    @IsIn(['Bolivianos', 'Dólares', 'bolivianos', 'dolares', 'Dolares'])
    moneda: string;

    @IsOptional()
    @IsNumber()
    sub_total?: number;

    @IsOptional()
    @IsNumber()
    descuento?: number;

    @IsOptional()
    @IsNumber()
    total?: number;

    @IsOptional()
    @IsString()
    observaciones?: string;

    @IsNotEmpty()
    @IsBoolean()
    facturado: boolean;

    @IsNotEmpty()
    @IsBoolean()
    cancelado: boolean;

    @IsNotEmpty()
    @IsNumber()
    idusuario: number;

    @IsOptional()
    @IsString()
    fecha_inicio?: string;

    @IsOptional()
    @IsString()
    fecha_fin?: string;

    @IsNotEmpty()
    @IsString()
    @IsIn(['activo', 'inactivo', 'en_proceso', 'terminado'])
    estado: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateDetalleOrdenTrabajoDto)
    detalles?: CreateDetalleOrdenTrabajoDto[];
}
