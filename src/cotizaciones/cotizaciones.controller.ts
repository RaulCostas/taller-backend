import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CotizacionesService } from './cotizaciones.service';
import { CreateCotizacionDto } from './dto/create-cotizacion.dto';
import { UpdateCotizacionDto } from './dto/update-cotizacion.dto';

@Controller('cotizaciones')
export class CotizacionesController {
    constructor(private readonly servicio: CotizacionesService) { }

    @Post()
    create(@Body() createDto: CreateCotizacionDto) {
        return this.servicio.create(createDto);
    }

    @Get()
    findAll() {
        return this.servicio.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.servicio.findOne(+id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateDto: UpdateCotizacionDto) {
        return this.servicio.update(+id, updateDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.servicio.remove(+id);
    }
}
