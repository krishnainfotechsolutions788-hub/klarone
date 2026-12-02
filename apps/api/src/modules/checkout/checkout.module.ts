import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { PrismaModule } from "../../database/prisma.module";
import { CheckoutCleanupService } from "./checkout-cleanup.service";
import { CheckoutController } from "./checkout.controller";
import { CheckoutService } from "./checkout.service";

@Module({
  imports: [PrismaModule, ScheduleModule.forRoot()],
  controllers: [CheckoutController],
  providers: [CheckoutService, CheckoutCleanupService],
  exports: [CheckoutService],
})
export class CheckoutModule {}
