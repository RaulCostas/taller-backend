import { IsNotEmpty, IsString, IsNumber, IsOptional, IsIn, IsArray } from 'class-validator';

export class CreateDetalleOrdenTrabajoDto {
    @IsNotEmpty()
    @IsNumber()
    idorden_trabajo: number;

    @IsOptional()
    @IsString()
    idprecio_taller?: string;

    @IsOptional()
    @IsString()
    idprecio_seguro?: string;

    @IsNotEmpty()
    @IsNumber()
    cantidad: number;

    @IsNotEmpty()
    @IsNumber()
    precio_unitario: number;

    @IsNotEmpty()
    @IsNumber()
    total: number;

    @IsOptional()
    @IsString()
    nivel?: string;

    @IsOptional()
    @IsString()
    observaciones?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    imagenes?: string[];

    @IsOptional()
    @IsString()
    detalle?: string;
}
