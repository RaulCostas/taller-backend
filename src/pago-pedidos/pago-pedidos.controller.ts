import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { PagoPedidosService } from './pago-pedidos.service';
import { CreatePagoPedidoDto } from './dto/create-pago-pedido.dto';

@Controller('pago-pedidos')
export class PagoPedidosController {
    constructor(private readonly pagoPedidosService: PagoPedidosService) { }

    @Post()
    create(@Body() createPagoPedidoDto: CreatePagoPedidoDto) {
        return this.pagoPedidosService.create(createPagoPedidoDto);
    }

    @Get()
    findAll() {
        return this.pagoPedidosService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.pagoPedidosService.findOne(id);
    }

    @Get('pedido/:id')
    findByPedido(@Param('id') id: string) {
        return this.pagoPedidosService.findByPedido(+id);
    }
}
