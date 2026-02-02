import { IsString, IsNumber, IsDateString, IsIn, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateEgresoDto {
    @IsDateString()
    @IsNotEmpty()
    fecha: string;

    @IsString()
    @IsNotEmpty()
    @IsIn(['Consultorio', 'Casa', 'Taller'])
    destino: string;

    @IsString()
    @IsNotEmpty()
    detalle: string;

    @IsNumber()
    @Type(() => Number)
    @IsNotEmpty()
    monto: number;

    @IsString()
    @IsNotEmpty()
    @IsIn(['Bolivianos', 'Dólares'])
    moneda: string;

    @IsNumber()
    @Type(() => Number)
    @IsNotEmpty()
    formaPagoId: number;
}
