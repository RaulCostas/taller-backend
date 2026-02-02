import { Controller, Get, Post, Body, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ChatbotService } from './chatbot.service';

@Controller('chatbot')
export class ChatbotController {
    constructor(private readonly chatbotService: ChatbotService) { }

    @Get('status')
    getStatus() {
        return this.chatbotService.getStatus();
    }

    @Post('initialize')
    initialize(@Body() body: { phoneNumber?: string }) {
        return this.chatbotService.initialize(body.phoneNumber);
    }

    @Post('disconnect')
    disconnect() {
        return this.chatbotService.disconnect();
    }

    @Post('send-document')
    @UseInterceptors(FileInterceptor('file'))
    async sendDocument(
        @UploadedFile() file: Express.Multer.File,
        @Body('phoneNumber') phoneNumber: string,
        @Body('caption') caption?: string
    ) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }
        if (!phoneNumber) {
            throw new BadRequestException('Phone number is required');
        }

        return this.chatbotService.sendDocument(
            phoneNumber,
            file.buffer,
            file.originalname,
            caption
        );
    }

    @Post('reset')
    reset() {
        return this.chatbotService.resetSession();
    }
}
