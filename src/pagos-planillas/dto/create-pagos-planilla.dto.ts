import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreatePagosPlanillaDto {
    @IsNumber()
    planilla_id: number;

    @IsNumber()
    idforma_pago: number;

    @IsNumber()
    iduser: number;

    @IsNumber()
    monto: number;

    @IsOptional()
    @IsString()
    observaciones?: string;
}
