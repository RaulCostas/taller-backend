import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PagosTrabajosAsignadosService } from './pagos-trabajos-asignados.service';
import { CreatePagoTrabajoAsignadoDto } from './dto/create-pagos-trabajos-asignado.dto';
import { UpdatePagosTrabajosAsignadoDto } from './dto/update-pagos-trabajos-asignado.dto';

@Controller('pagos-trabajos-asignados')
export class PagosTrabajosAsignadosController {
  constructor(private readonly pagosService: PagosTrabajosAsignadosService) { }

  @Post()
  create(@Body() createDto: CreatePagoTrabajoAsignadoDto) {
    return this.pagosService.create(createDto);
  }

  @Get()
  findAll() {
    return this.pagosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pagosService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: UpdatePagosTrabajosAsignadoDto) {
    return this.pagosService.update(+id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.pagosService.remove(+id);
  }
}
