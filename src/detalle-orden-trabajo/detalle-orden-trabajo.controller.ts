import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { DetalleOrdenTrabajoService } from './detalle-orden-trabajo.service';
import { CreateDetalleOrdenTrabajoDto } from './dto/create-detalle-orden-trabajo.dto';
import { UpdateDetalleOrdenTrabajoDto } from './dto/update-detalle-orden-trabajo.dto';

@Controller('detalle-orden-trabajo')
export class DetalleOrdenTrabajoController {
    constructor(private readonly detalleOrdenTrabajoService: DetalleOrdenTrabajoService) { }

    @Post()
    create(@Body() createDetalleOrdenTrabajoDto: CreateDetalleOrdenTrabajoDto) {
        return this.detalleOrdenTrabajoService.create(createDetalleOrdenTrabajoDto);
    }

    @Get()
    findAll() {
        return this.detalleOrdenTrabajoService.findAll();
    }

    @Get('orden/:idorden')
    findByOrden(@Param('idorden') idorden: string) {
        return this.detalleOrdenTrabajoService.findByOrden(+idorden);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.detalleOrdenTrabajoService.findOne(+id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateDetalleOrdenTrabajoDto: UpdateDetalleOrdenTrabajoDto) {
        return this.detalleOrdenTrabajoService.update(+id, updateDetalleOrdenTrabajoDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.detalleOrdenTrabajoService.remove(+id);
    }
}
