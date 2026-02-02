import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
} from '@whiskeysockets/baileys';
import * as QRCode from 'qrcode';
import { ChatbotIntentosService } from './chatbot-intentos.service';
import pino from 'pino';
import * as fs from 'fs';
import * as path from 'path';
import { InventarioService } from '../inventario/inventario.service';
import { PagosGastosFijosService } from '../pagos_gastos_fijos/pagos_gastos_fijos.service';
import { GastosFijosService } from '../gastos_fijos/gastos_fijos.service';
import { ReportesService } from '../reportes/reportes.service';

@Injectable()
export class ChatbotService implements OnModuleInit, OnModuleDestroy {
    private sock: any;
    private readonly logger = new Logger(ChatbotService.name);
    private qrCode: string | null = null;
    private pairingCode: string | null = null;
    private isPairing: boolean = false;
    private isExplicitDisconnect: boolean = false;
    private status: 'disconnected' | 'connecting' | 'connected' | 'qr' | 'pairing' = 'disconnected';
    private saveCreds: any;

    constructor(
        private readonly intentosService: ChatbotIntentosService,
        private readonly inventarioService: InventarioService,
        private readonly pagosFijosService: PagosGastosFijosService,
        private readonly gastosFijosService: GastosFijosService,
        private readonly reportesService: ReportesService,
    ) { }

    onModuleInit() {
        const authPath = path.resolve('wa_auth_info');
        if (fs.existsSync(authPath) && fs.readdirSync(authPath).length > 0) {
            this.logger.log('Found existing session. Auto-initializing...');
            this.initialize();
        }
    }

    async onModuleDestroy() {
        if (this.sock) {
            this.sock.end(undefined);
        }
    }

    async initialize(phoneNumber?: string) {
        if (this.status === 'connected') {
            return { status: this.status };
        }

        this.status = 'connecting';
        this.isPairing = !!phoneNumber;
        this.isExplicitDisconnect = false;

        try {
            const { state, saveCreds } = await useMultiFileAuthState('wa_auth_info');
            this.saveCreds = saveCreds;

            this.sock = makeWASocket({
                logger: pino({ level: 'silent' }) as any,
                printQRInTerminal: true,
                auth: state,
                connectTimeoutMs: 60000,
                retryRequestDelayMs: 2000,
                browser: ['Ubuntu', 'Chrome', '20.0.04'],
            });

            this.sock.ev.on('connection.update', async (update: any) => {
                const { connection, lastDisconnect, qr } = update;

                if (qr && !this.isPairing) {
                    this.status = 'qr';
                    this.qrCode = await QRCode.toDataURL(qr);
                }

                if (connection === 'close') {
                    const statusCode = (lastDisconnect?.error as any)?.output?.statusCode;
                    const shouldReconnect = statusCode !== DisconnectReason.loggedOut && !this.isExplicitDisconnect;

                    this.logger.warn(`Connection closed. Status: ${statusCode}, Reconnect: ${shouldReconnect}`);

                    if (shouldReconnect) {
                        this.status = 'connecting';
                        // Reconnect after delay
                        setTimeout(() => this.initialize(), 3000);
                    } else {
                        this.status = 'disconnected';
                        this.qrCode = null;
                        this.logger.log('Session logged out. Clean start required.');
                    }
                } else if (connection === 'open') {
                    this.logger.log('Connection opened successfully');
                    this.status = 'connected';
                    this.qrCode = null;
                }
            });

            this.sock.ev.on('creds.update', this.saveCreds);

            this.sock.ev.on('messages.upsert', async (m: any) => {
                if (m.type !== 'notify') return;

                for (const msg of m.messages) {
                    if (!msg.key.fromMe) {
                        await this.handleMessage(msg);
                    }
                }
            });

            if (phoneNumber && !this.sock.authState.creds.registered) {
                this.status = 'pairing';
                setTimeout(async () => {
                    try {
                        const code = await this.sock.requestPairingCode(phoneNumber);
                        this.pairingCode = code;
                        this.logger.log(`Pairing code generated: ${code}`);
                    } catch (err) {
                        this.logger.error('Failed to generate pairing code', err);
                    }
                }, 3000);
            }

        } catch (error) {
            this.logger.error('Error initializing bot (Global Catch):', error);
            if (error instanceof Error) {
                this.logger.error('Stack:', error.stack);
            }
            this.status = 'disconnected';
        }

        return { status: this.status };
    }

    async handleMessage(msg: any) {
        const remoteJid = msg.key.remoteJid;
        if (!remoteJid || remoteJid.endsWith('@g.us')) return;

        const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || '';
        if (!text) return;

        const normalizedText = text.toLowerCase();

        // Check for "Hoja Diaria" query
        if (normalizedText.includes('hoja diaria')) {
            try {
                const now = new Date();
                const today = now.toISOString().split('T')[0];
                const res = await this.reportesService.getHojaDiaria(today);

                let reply = "📋 *HOJA DIARIA - RESUMEN DE HOY*\n";
                reply += `📅 Fecha: ${today}\n\n`;

                // Calculate Totals
                let totalIngresosBs = 0;
                let totalIngresosUsd = 0;
                res.ingresos.forEach(i => {
                    if (i.moneda === 'Bolivianos') totalIngresosBs += Number(i.monto);
                    else totalIngresosUsd += Number(i.monto);
                });

                let totalEgresosBs = 0;
                let totalEgresosUsd = 0;

                const sumEgresos = (list: any[], amountKey: string = 'monto') => {
                    list.forEach(item => {
                        const amount = Number(item[amountKey]);
                        const moneda = item.moneda || 'Bolivianos';
                        if (moneda === 'Bolivianos') totalEgresosBs += amount;
                        else totalEgresosUsd += amount;
                    });
                };

                sumEgresos(res.egresos);
                sumEgresos(res.pagosPersonal, 'total');
                sumEgresos(res.pagosProveedor.map(p => ({ ...p, monto: p.material_pedido?.total })));
                sumEgresos(res.pagosGastosFijos);
                sumEgresos(res.insumos, 'total');
                sumEgresos(res.anticipos);
                sumEgresos(res.pagosPlanillas);

                reply += "🟢 *INGRESOS:* \n";
                reply += `💰 Bs. ${totalIngresosBs.toFixed(2)}\n`;
                reply += `💰 $us. ${totalIngresosUsd.toFixed(2)}\n\n`;

                reply += "🔴 *EGRESOS TOTALES:* \n";
                reply += `💸 Bs. ${totalEgresosBs.toFixed(2)}\n`;
                reply += `💸 $us. ${totalEgresosUsd.toFixed(2)}\n\n`;

                reply += "──────────────────\n";
                reply += "⚖️ *SALDO NETO:* \n";
                reply += `*Bs. ${(totalIngresosBs - totalEgresosBs).toFixed(2)}*\n`;
                reply += `*$us. ${(totalIngresosUsd - totalEgresosUsd).toFixed(2)}*\n\n`;

                reply += "_Para ver detalles por categoría, consulta la web._";

                await this.sendMessage(remoteJid, reply);
                return;
            } catch (error) {
                this.logger.error('Error querying Hoja Diaria:', error);
                await this.sendMessage(remoteJid, 'Hubo un error al generar la Hoja Diaria. Por favor, intenta de nuevo.');
                return;
            }
        }

        // Check for "Gastos Fijos" query
        if (normalizedText.includes('gastos fijos')) {
            try {
                const now = new Date();
                const today = now.toISOString().split('T')[0];
                const currentDay = now.getDate();

                const pagos = await this.pagosFijosService.findAll(today);
                const programados = await this.gastosFijosService.findByDay(currentDay);

                let reply = "📊 *RESUMEN DE GASTOS FIJOS*\n";
                reply += `📅 Fecha: ${today}\n\n`;

                // 1. Mostrar Programados para hoy
                if (programados.length > 0) {
                    reply += `📅 *Gasto(s) Programado(s) para hoy (Día ${currentDay}):*\n`;
                    programados.forEach(g => {
                        const monto = Number(g.monto).toFixed(2);
                        const moneda = g.moneda === 'Bolivianos' ? 'Bs.' : '$us.';
                        reply += `• ${g.gasto_fijo}: ${monto} ${moneda}\n`;
                    });
                    reply += "\n";
                }

                // 2. Mostrar Pagos realizados hoy
                reply += "💰 *Pagos Registrados Hoy:* \n";
                if (pagos.length === 0) {
                    reply += "_No se han registrado pagos para hoy._\n";
                } else {
                    let totalBs = 0;
                    let totalUsd = 0;

                    pagos.forEach((p, index) => {
                        const desc = p.gastoFijo?.gasto_fijo || 'Gasto';
                        const monto = Number(p.monto).toFixed(2);
                        const moneda = p.moneda === 'Bolivianos' ? 'Bs.' : '$us.';

                        if (p.moneda === 'Bolivianos') totalBs += Number(p.monto);
                        else totalUsd += Number(p.monto);

                        reply += `${index + 1}. *${desc}*: ${monto} ${moneda}\n`;
                        if (p.observaciones) reply += `   _Obs: ${p.observaciones}_\n`;
                    });

                    reply += "\n──────────────────\n";
                    reply += `💰 *TOTAL BS:* ${totalBs.toFixed(2)} Bs.\n`;
                    reply += `💰 *TOTAL $US:* ${totalUsd.toFixed(2)} $us.\n`;
                }

                await this.sendMessage(remoteJid, reply);
                return;
            } catch (error) {
                this.logger.error('Error querying fixed expenses:', error);
                await this.sendMessage(remoteJid, 'Hubo un error al consultar los gastos fijos. Por favor, intenta de nuevo.');
                return;
            }
        }

        // Check for inventory queries first
        const inventoryKeywords = ['inventario', 'stock', 'cantidad', 'cuanto', 'cuanta', 'hay', 'tengo', 'existe', 'disponible'];
        const hasInventoryKeyword = inventoryKeywords.some(keyword => normalizedText.includes(keyword));

        if (hasInventoryKeyword) {
            // Extract product name from query
            // Remove common words to get the product name
            let productQuery = normalizedText
                .replace(/[¿?]/g, '')
                .replace(/\bcuanto(s)?\b/gi, '')
                .replace(/\bcuánto(s)?\b/gi, '')
                .replace(/\bcuanta(s)?\b/gi, '')
                .replace(/\bcuánta(s)?\b/gi, '')
                .replace(/\bhay\b/gi, '')
                .replace(/\btengo\b/gi, '')
                .replace(/\bexiste(n)?\b/gi, '')
                .replace(/\bdisponible(s)?\b/gi, '')
                .replace(/\ben el\b/gi, '')
                .replace(/\ben la\b/gi, '')
                .replace(/\ben\b/gi, '')
                .replace(/\bel\b/gi, '')
                .replace(/\bla\b/gi, '')
                .replace(/\bde\b/gi, '')
                .replace(/\binventario\b/gi, '')
                .replace(/\bstock\b/gi, '')
                .replace(/\bcantidad\b/gi, '')
                .trim();

            if (productQuery.length > 2) {
                try {
                    // Split the query into words and filter short or common words
                    const searchWords = productQuery
                        .split(/\s+/)
                        .filter(word => word.length > 2 || !isNaN(Number(word)))
                        .map(word => {
                            // Basic plural to singular (very simple for Spanish)
                            if (word.length > 4 && word.endsWith('s')) {
                                // If it ends in 'es', remove 'es', otherwise remove 's'
                                if (word.endsWith('es')) return word.slice(0, -2);
                                return word.slice(0, -1);
                            }
                            return word;
                        });

                    if (searchWords.length === 0) {
                        await this.sendMessage(remoteJid, `No entendí bien qué producto buscas. Prueba con palabras más específicas.`);
                        return;
                    }

                    // Build query to match all words
                    const builder = (this.inventarioService as any).inventarioRepository
                        .createQueryBuilder('inventario')
                        .leftJoinAndSelect('inventario.unidad_medida', 'unidad_medida')
                        .leftJoinAndSelect('inventario.grupo_inventario', 'grupo_inventario')
                        .where('inventario.estado = :estado', { estado: 'activo' });

                    searchWords.forEach((word, index) => {
                        builder.andWhere(`LOWER(inventario.descripcion) LIKE LOWER(:word${index})`, {
                            [`word${index}`]: `%${word}%`
                        });
                    });

                    const results = await builder.getMany();

                    if (results.length === 0) {
                        await this.sendMessage(remoteJid, `No encontré ningún producto con "${productQuery}" en el inventario.`);
                        return;
                    }

                    if (results.length === 1) {
                        const item = results[0];
                        const unidad = item.unidad_medida?.medida || 'unidades';
                        const stockStatus = item.cantidad_existente <= item.stock_minimo ? '⚠️ STOCK BAJO' : '✅';
                        const reply = `${stockStatus} *${item.descripcion}*\n` +
                            `Cantidad disponible: *${item.cantidad_existente} ${unidad}*\n` +
                            `Stock mínimo: ${item.stock_minimo} ${unidad}`;
                        await this.sendMessage(remoteJid, reply);
                        return;
                    }

                    if (results.length <= 5) {
                        let reply = `Encontré ${results.length} productos:\n\n`;
                        results.forEach((item, index) => {
                            const unidad = item.unidad_medida?.medida || 'unidades';
                            const stockStatus = item.cantidad_existente <= item.stock_minimo ? '⚠️' : '✅';
                            reply += `${index + 1}. ${stockStatus} *${item.descripcion}*\n`;
                            reply += `   Disponible: *${item.cantidad_existente} ${unidad}*\n\n`;
                        });
                        await this.sendMessage(remoteJid, reply);
                        return;
                    }

                    // Too many results
                    await this.sendMessage(remoteJid, `Encontré ${results.length} productos. Por favor, sé más específico en tu búsqueda.`);
                    return;
                } catch (error) {
                    this.logger.error('Error querying inventory:', error);
                    await this.sendMessage(remoteJid, 'Hubo un error al consultar el inventario. Por favor, intenta de nuevo.');
                    return;
                }
            }
        }

        // Find match in intents
        const intents = await this.intentosService.findAllActive();
        let reply = '';

        for (const intent of intents) {
            const keywords = intent.keywords.toLowerCase().split(',').map(k => k.trim());
            const matched = keywords.some(k => normalizedText.includes(k));
            if (matched && intent.replyTemplate) {
                reply = intent.replyTemplate;
                break;
            }
        }

        if (reply) {
            await this.sendMessage(remoteJid, reply);
        }
    }

    async sendMessage(jid: string, text: string) {
        if (this.sock) {
            await this.sock.sendMessage(jid, { text });
        }
    }

    async sendDocument(phoneNumber: string, pdfBuffer: Buffer, fileName: string, caption?: string) {
        if (!this.sock || this.status !== 'connected') {
            throw new Error('Bot is not connected');
        }

        try {
            // Format phone number to WhatsApp JID format
            // Remove any non-numeric characters
            const cleanPhone = phoneNumber.replace(/\D/g, '');
            const jid = `${cleanPhone}@s.whatsapp.net`;

            // Send document
            await this.sock.sendMessage(jid, {
                document: pdfBuffer,
                mimetype: 'application/pdf',
                fileName: fileName,
                caption: caption || ''
            });

            this.logger.log(`Document sent successfully to ${phoneNumber}`);
            return { success: true, message: 'Document sent successfully' };
        } catch (error) {
            this.logger.error('Error sending document:', error);
            throw new Error('Failed to send document via WhatsApp');
        }
    }

    getStatus() {
        return { status: this.status, qr: this.qrCode, pairingCode: this.pairingCode };
    }

    async disconnect() {
        if (this.sock) {
            this.isExplicitDisconnect = true;
            this.sock.end(undefined);
            this.status = 'disconnected';
            this.qrCode = null;
        }
    }

    async resetSession() {
        await this.disconnect();
        await new Promise(resolve => setTimeout(resolve, 1000));
        const authPath = path.resolve('wa_auth_info');
        if (fs.existsSync(authPath)) {
            fs.rmSync(authPath, { recursive: true, force: true });
        }
    }
}
