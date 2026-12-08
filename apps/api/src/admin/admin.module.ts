import { Module } from '@nestjs/common';
import { ContentModule } from '../content/content.module.js';
import { AdminAuthService } from './admin-auth.service.js';
import { AdminController } from './admin.controller.js';
import { AdminGuard } from './admin.guard.js';
import { PhotosService } from './photos.service.js';

@Module({
  imports: [ContentModule],
  controllers: [AdminController],
  providers: [AdminAuthService, AdminGuard, PhotosService],
})
export class AdminModule {}
