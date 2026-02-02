import { IsNotEmpty, IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateInventarioDto {
    @IsNotEmpty()
    @IsString()
    descripcion: string;

    @IsNotEmpty()
    @IsNumber()
    cantidad_existente: number;

    @IsNotEmpty()
    @IsNumber()
    stock_minimo: number;

    @IsOptional()
    @IsString()
    estado?: string;

    @IsNotEmpty()
    @IsString()
    idunidad_medida: string;

    @IsNotEmpty()
    @IsString()
    id_grupo_inventario: string;
}
