import { IsNumber, IsOptional, IsObject, IsString } from 'class-validator';

export class CreateInventarioVehiculoDto {
    @IsNumber()
    id_orden_trabajo: number;

    @IsOptional()
    @IsObject()
    exterior?: Record<string, string>;

    @IsOptional()
    @IsObject()
    interior?: Record<string, string>;

    @IsOptional()
    @IsObject()
    bajo_capo?: Record<string, string>;

    @IsOptional()
    @IsObject()
    accesorios?: Record<string, string>;

    @IsOptional()
    @IsString()
    observaciones?: string;
}
