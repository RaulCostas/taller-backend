import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PagoOrdenService } from './pago-orden.service';
import { CreatePagoOrdenDto } from './dto/create-pago-orden.dto';
import { UpdatePagoOrdenDto } from './dto/update-pago-orden.dto';

@Controller('pago-orden')
export class PagoOrdenController {
    constructor(private readonly pagoOrdenService: PagoOrdenService) { }

    @Post()
    create(@Body() createPagoOrdenDto: CreatePagoOrdenDto) {
        return this.pagoOrdenService.create(createPagoOrdenDto);
    }

    @Get()
    findAll() {
        return this.pagoOrdenService.findAll();
    }

    @Get('ordenes-con-saldo')
    getOrdenesConSaldo() {
        return this.pagoOrdenService.getOrdenesConSaldo();
    }

    @Get('orden/:id')
    findByOrdenTrabajo(@Param('id') id: string) {
        return this.pagoOrdenService.findByOrdenTrabajo(+id);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.pagoOrdenService.findOne(+id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updatePagoOrdenDto: UpdatePagoOrdenDto) {
        return this.pagoOrdenService.update(+id, updatePagoOrdenDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.pagoOrdenService.remove(+id);
    }
}
