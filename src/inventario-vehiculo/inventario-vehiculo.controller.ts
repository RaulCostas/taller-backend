import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { InventarioVehiculoService } from './inventario-vehiculo.service';
import { CreateInventarioVehiculoDto } from './dto/create-inventario-vehiculo.dto';
import { UpdateInventarioVehiculoDto } from './dto/update-inventario-vehiculo.dto';

@Controller('inventario-vehiculo')
export class InventarioVehiculoController {
  constructor(private readonly inventarioService: InventarioVehiculoService) { }

  @Post()
  create(@Body() createDto: CreateInventarioVehiculoDto) {
    return this.inventarioService.create(createDto);
  }

  @Get()
  findAll() {
    return this.inventarioService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.inventarioService.findOne(+id);
  }

  @Get('orden/:id')
  findByOrden(@Param('id') id: string) {
    return this.inventarioService.findByOrden(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: UpdateInventarioVehiculoDto) {
    return this.inventarioService.update(+id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.inventarioService.remove(+id);
  }
}
