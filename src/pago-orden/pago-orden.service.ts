import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { CreatePagoOrdenDto } from './dto/create-pago-orden.dto';
import { UpdatePagoOrdenDto } from './dto/update-pago-orden.dto';
import { PagoOrden } from './entities/pago-orden.entity';
import { OrdenTrabajo } from '../ordenes-trabajo/entities/orden-trabajo.entity';

@Injectable()
export class PagoOrdenService {
    constructor(
        @InjectRepository(PagoOrden)
        private pagoOrdenRepository: Repository<PagoOrden>,
        @InjectRepository(OrdenTrabajo)
        private ordenTrabajoRepository: Repository<OrdenTrabajo>,
    ) { }

    async updateOrdenCanceladoStatus(idorden_trabajo: number): Promise<void> {
        const orden = await this.ordenTrabajoRepository.findOne({ where: { id: idorden_trabajo } });
        if (!orden) return;

        const pagos = await this.pagoOrdenRepository.find({ where: { idorden_trabajo } });

        const totalPagado = pagos.reduce((sum, pago) => {
            // Convert to Bolivianos if payment is in Dólares
            // Assuming orden.moneda is 'Bolivianos' or consistent with calculation logic
            // Ideally we need to respect currencies, but for now using the same logic as getOrdenesConSaldo
            if (pago.moneda === 'Dólares' && pago.tc) { // Assuming global currency is Bs
                // NOTE: This logic assumes 'total' is in Bs. If 'total' is in Dollars, this comparison might be off.
                // However, following 'getOrdenesConSaldo' logic:
                return sum + (Number(pago.monto) * Number(pago.tc));
            }
            return sum + Number(pago.monto);
        }, 0);

        // Simple check: if total paid >= total order, then cancelado = true
        // NOTE: Strictly comparing numbers carefully due to floating point
        const saldo = Number(orden.total) - totalPagado;

        // Allow a small margin of error for floating point calculations (e.g. 0.01)
        const isCancelado = saldo <= 0.05;

        if (orden.cancelado !== isCancelado) {
            orden.cancelado = isCancelado;
            await this.ordenTrabajoRepository.save(orden);
        }
    }

    async create(createPagoOrdenDto: CreatePagoOrdenDto): Promise<PagoOrden> {
        const pago = this.pagoOrdenRepository.create(createPagoOrdenDto);
        const savedPago = await this.pagoOrdenRepository.save(pago);

        await this.updateOrdenCanceladoStatus(savedPago.idorden_trabajo);

        return savedPago;
    }

    async findAll(): Promise<PagoOrden[]> {
        return await this.pagoOrdenRepository.find({
            order: { fecha: 'DESC' },
        });
    }

    async findOne(id: number): Promise<PagoOrden> {
        const pago = await this.pagoOrdenRepository.findOne({ where: { id } });
        if (!pago) {
            throw new NotFoundException(`Pago con ID ${id} no encontrado`);
        }
        return pago;
    }

    async findByOrdenTrabajo(idorden_trabajo: number): Promise<PagoOrden[]> {
        return await this.pagoOrdenRepository.find({
            where: { idorden_trabajo },
            order: { fecha: 'DESC' },
        });
    }

    async getOrdenesConSaldo(): Promise<any[]> {
        // Fix: Filter by excluding 'inactivo' instead of forcing 'activo'
        // This allows orders with states like 'en_proceso' or 'terminado' to appear
        const ordenes = await this.ordenTrabajoRepository.find({
            where: {
                estado: Not('inactivo'),
                cancelado: false
            },
            order: { fecha_registro: 'DESC' },
        });

        // For each order, calculate the balance
        const ordenesConSaldo: any[] = [];

        for (const orden of ordenes) {
            // Get all payments for this order
            const pagos = await this.pagoOrdenRepository.find({
                where: { idorden_trabajo: orden.id },
            });

            // Calculate total paid
            const totalPagado = pagos.reduce((sum, pago) => {
                // Convert to Bolivianos if payment is in Dólares
                if (pago.moneda === 'Dólares' && pago.tc) {
                    return sum + (Number(pago.monto) * Number(pago.tc));
                }
                return sum + Number(pago.monto);
            }, 0);

            // Calculate balance
            const saldo = Number(orden.total) - totalPagado;

            // Only include orders with pending balance (Double check, although cancelado=false *should* imply this)
            if (saldo > 0.05) { // Using same epsilon
                ordenesConSaldo.push({
                    ...orden,
                    total_pagado: totalPagado,
                    saldo: saldo,
                    pagos: pagos,
                });
            }
        }

        return ordenesConSaldo;
    }

    async update(id: number, updatePagoOrdenDto: UpdatePagoOrdenDto): Promise<PagoOrden> {
        const pago = await this.findOne(id);
        Object.assign(pago, updatePagoOrdenDto);
        const savedPago = await this.pagoOrdenRepository.save(pago);

        await this.updateOrdenCanceladoStatus(savedPago.idorden_trabajo);

        return savedPago;
    }

    async remove(id: number): Promise<void> {
        const pago = await this.findOne(id);
        const idOrden = pago.idorden_trabajo;
        await this.pagoOrdenRepository.remove(pago);

        await this.updateOrdenCanceladoStatus(idOrden);
    }
}
