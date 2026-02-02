import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePlanillaDto } from './dto/create-planilla.dto';
import { UpdatePlanillaDto } from './dto/update-planilla.dto';
import { Planilla } from './entities/planilla.entity';
import { DetallePlanilla } from './entities/detalle-planilla.entity';

@Injectable()
export class PlanillasService {
  constructor(
    @InjectRepository(Planilla)
    private planillaRepository: Repository<Planilla>,
    @InjectRepository(DetallePlanilla)
    private detalleRepository: Repository<DetallePlanilla>,
  ) { }

  async create(createPlanillaDto: CreatePlanillaDto) {
    const { detalles, ...planillaData } = createPlanillaDto;

    const planilla = this.planillaRepository.create(planillaData);
    const savedPlanilla = await this.planillaRepository.save(planilla);

    if (detalles && detalles.length > 0) {
      const detalleEntities = detalles.map(d => {
        return this.detalleRepository.create({
          ...d,
          planilla: savedPlanilla,
          personal: { id: d.personal_id }
        });
      });
      await this.detalleRepository.save(detalleEntities);
    }

    return this.findOne(savedPlanilla.id);
  }

  async findAll(mes?: number, anio?: number) {
    const query = this.planillaRepository.createQueryBuilder('planilla')
      .leftJoinAndSelect('planilla.detalles', 'detalles')
      .leftJoinAndSelect('detalles.personal', 'personal')
      .leftJoinAndSelect('personal.area', 'area')
      .leftJoinAndSelect('planilla.pago_planilla', 'pago_planilla');

    if (mes) {
      query.andWhere('planilla.mes = :mes', { mes });
    }
    if (anio) {
      query.andWhere('planilla.anio = :anio', { anio });
    }

    return query.getMany();
  }

  async findOne(id: number) {
    return this.planillaRepository.findOne({
      where: { id },
      relations: ['detalles', 'detalles.personal', 'detalles.personal.area']
    });
  }

  async update(id: number, updatePlanillaDto: UpdatePlanillaDto) {
    const { detalles, ...planillaData } = updatePlanillaDto;

    // Update header
    await this.planillaRepository.update(id, planillaData);

    // Update details if provided
    if (detalles) {
      // Delete existing details
      await this.detalleRepository.delete({ planilla: { id } });

      // Create new details
      const detalleEntities = detalles.map(d => {
        return this.detalleRepository.create({
          ...d,
          planilla: { id },
          personal: { id: (d as any).personal_id } // CAST because UpdateDto might handle it differently but we use the same structure
        });
      });
      await this.detalleRepository.save(detalleEntities);
    }

    return this.findOne(id);
  }

  async remove(id: number) {
    return this.planillaRepository.delete(id);
  }
}
