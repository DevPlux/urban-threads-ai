import { Module } from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller.js';

import { AppService } from './app.service.js';

import { PrismaModule } from './prisma/prisma.module.js';

import { ProductsModule } from './products/products.module.js';

import { InventoryModule } from './inventory/inventory.module.js';

import { CategoriesModule } from './categories/categories.module.js';

import { AuthModule } from './auth/auth.module.js';

import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    PrismaModule,

    ProductsModule,

    InventoryModule,

    CategoriesModule,

    UsersModule,

    AuthModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}
