import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateDetalleMaterialPedidoDto } from './dto/create-detalle-material-pedido.dto';
import { UpdateDetalleMaterialPedidoDto } from './dto/update-detalle-material-pedido.dto';
import { DetalleMaterialPedido } from './entities/detalle-material-pedido.entity';
import { Inventario } from '../inventario/entities/inventario.entity';

@Injectable()
export class DetalleMaterialPedidoService {
  constructor(
    @InjectRepository(DetalleMaterialPedido)
    private readonly detalleRepository: Repository<DetalleMaterialPedido>,
    @InjectRepository(Inventario)
    private readonly inventarioRepository: Repository<Inventario>,
  ) { }

  async create(createDetalleDto: CreateDetalleMaterialPedidoDto) {
    const detalle = this.detalleRepository.create(createDetalleDto);
    const savedDetalle = await this.detalleRepository.save(detalle);

    // Update inventory stock
    const inventario = await this.inventarioRepository.findOneBy({ id: createDetalleDto.idinventario });
    if (inventario) {
      inventario.cantidad_existente += Number(createDetalleDto.cantidad);
      await this.inventarioRepository.save(inventario);
    }

    return savedDetalle;
  }

  async findAllByPedido(pedidoId: number) {
    return await this.detalleRepository.find({
      where: { idmaterial_pedido: pedidoId },
      relations: ['inventario', 'material_pedido'],
    });
  }

  async findOne(id: number) {
    const detalle = await this.detalleRepository.findOneBy({ id });
    if (!detalle) {
      throw new NotFoundException(`Detalle #${id} not found`);
    }
    return detalle;
  }

  async update(id: number, updateDto: UpdateDetalleMaterialPedidoDto) {
    const detalle = await this.findOne(id);
    this.detalleRepository.merge(detalle, updateDto);
    return await this.detalleRepository.save(detalle);
  }

  async remove(id: number) {
    const detalle = await this.findOne(id);
    return await this.detalleRepository.remove(detalle);
  }
}
