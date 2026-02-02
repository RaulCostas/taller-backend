import { IsString, IsNumber, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateDetalleCotizacionDto {
    @IsOptional()
    @IsNumber()
    cantidad?: number;

    @IsNumber()
    precio_unitario: number;

    @IsNumber()
    total: number;

    @IsOptional()
    @IsString()
    observaciones?: string;

    @IsOptional()
    @IsNumber()
    idprecio_taller?: number;

    @IsOptional()
    @IsNumber()
    idprecio_seguro?: number;

    @IsOptional()
    @IsString()
    nivel?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    imagenes?: string[];

    @IsString()
    detalle: string;
}

export class CreateCotizacionDto {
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

    @IsOptional()
    @IsString()
    correo?: string;

    @IsOptional()
    @IsString()
    particular_seguro?: string;

    @IsOptional()
    @IsNumber()
    idseguro?: number;

    @IsOptional()
    @IsNumber()
    idinspector?: number;

    @IsNumber()
    idmarca_auto: number;

    @IsString()
    modelo: string;

    @IsOptional()
    @IsString()
    placa?: string;

    @IsOptional()
    @IsString()
    color?: string;

    @IsOptional()
    @IsNumber()
    anio?: number;

    @IsNumber()
    idtipo_vehiculo: number;

    @IsOptional()
    @IsString()
    motor?: string;

    @IsOptional()
    @IsString()
    chasis?: string;

    @IsString()
    moneda: string;

    @IsNumber()
    sub_total: number;

    @IsNumber()
    descuento: number;

    @IsNumber()
    total: number;

    @IsOptional()
    @IsString()
    observaciones?: string;

    @IsNumber()
    idusuario: number;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateDetalleCotizacionDto)
    detalles: CreateDetalleCotizacionDto[];
}
