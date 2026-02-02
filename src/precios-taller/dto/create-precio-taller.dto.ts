import { IsNotEmpty, IsNumber, IsString, IsIn } from 'class-validator';

export class CreatePrecioTallerDto {
    @IsNotEmpty()
    @IsString()
    idcategoria_servicio: string;

    @IsNotEmpty()
    @IsString()
    detalle: string;

    @IsNotEmpty()
    @IsNumber()
    precio: number;

    @IsNotEmpty()
    @IsString()
    @IsIn(['activo', 'inactivo'])
    estado: string;
}
