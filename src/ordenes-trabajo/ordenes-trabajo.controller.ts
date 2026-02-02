import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { OrdenesTrabajoService } from './ordenes-trabajo.service';
import { CreateOrdenTrabajoDto } from './dto/create-orden-trabajo.dto';
import { UpdateOrdenTrabajoDto } from './dto/update-orden-trabajo.dto';

@Controller('ordenes-trabajo')
export class OrdenesTrabajoController {
    constructor(private readonly ordenesTrabajoService: OrdenesTrabajoService) { }

    @Post()
    create(@Body() createOrdenTrabajoDto: CreateOrdenTrabajoDto) {
        console.log('Received Create DTO:', JSON.stringify(createOrdenTrabajoDto, null, 2));
        return this.ordenesTrabajoService.create(createOrdenTrabajoDto);
    }

    @Get()
    findAll() {
        return this.ordenesTrabajoService.findAll();
    }

    @Get('by-placa/:placa')
    findByPlaca(@Param('placa') placa: string) {
        return this.ordenesTrabajoService.findByPlaca(placa);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.ordenesTrabajoService.findOne(+id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateOrdenTrabajoDto: UpdateOrdenTrabajoDto) {
        console.log('Update Orden ID:', id);
        console.log('Update Payload:', updateOrdenTrabajoDto);
        return this.ordenesTrabajoService.update(+id, updateOrdenTrabajoDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.ordenesTrabajoService.remove(+id);
    }

    @Patch(':id/reactivate')
    reactivate(@Param('id') id: string) {
        return this.ordenesTrabajoService.reactivate(+id);
    }
}
