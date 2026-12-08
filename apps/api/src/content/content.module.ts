import { Module } from '@nestjs/common';
import { ContentController } from './content.controller.js';
import { ContentService } from './content.service.js';
import { ContentStore } from './content.store.js';

@Module({
  controllers: [ContentController],
  providers: [ContentStore, ContentService],
  exports: [ContentStore],
})
export class ContentModule {}
