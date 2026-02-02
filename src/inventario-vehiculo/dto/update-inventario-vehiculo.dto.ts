import { PartialType } from '@nestjs/mapped-types';
import { CreateInventarioVehiculoDto } from './create-inventario-vehiculo.dto';

export class UpdateInventarioVehiculoDto extends PartialType(CreateInventarioVehiculoDto) { }
