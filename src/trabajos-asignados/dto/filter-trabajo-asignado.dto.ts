import { IsOptional, IsNumber, IsDateString, IsBooleanString } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterTrabajoAsignadoDto {
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    personalId?: number;

    @IsOptional()
    @IsDateString()
    fechaInicio?: string;

    @IsOptional()
    @IsDateString()
    fechaFin?: string;

    @IsOptional()
    @IsBooleanString()
    terminado?: string; // 'true' or 'false'
}
