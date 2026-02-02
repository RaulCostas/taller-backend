import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventarioVehiculoService } from './inventario-vehiculo.service';
import { InventarioVehiculoController } from './inventario-vehiculo.controller';
import { InventarioVehiculo } from './entities/inventario-vehiculo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([InventarioVehiculo])],
  controllers: [InventarioVehiculoController],
  providers: [InventarioVehiculoService],
})
export class InventarioVehiculoModule { }
