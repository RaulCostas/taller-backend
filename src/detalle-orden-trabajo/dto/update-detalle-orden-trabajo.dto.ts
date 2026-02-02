import { PartialType } from '@nestjs/mapped-types';
import { CreateDetalleOrdenTrabajoDto } from './create-detalle-orden-trabajo.dto';

export class UpdateDetalleOrdenTrabajoDto extends PartialType(CreateDetalleOrdenTrabajoDto) { }
