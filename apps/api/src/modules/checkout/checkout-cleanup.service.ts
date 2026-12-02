import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { CheckoutService } from "./checkout.service";

@Injectable()
export class CheckoutCleanupService {
  private readonly logger = new Logger(CheckoutCleanupService.name);

  constructor(private readonly checkoutService: CheckoutService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleExpiredPendingOrders(): Promise<void> {
    try {
      const expired = await this.checkoutService.expireStalePendingOrders();
      if (expired > 0) {
        this.logger.log(
          `Expired ${expired} stale pending checkout order(s) and released reserved inventory.`,
        );
      }
    } catch (err) {
      this.logger.error(
        `Failed to sweep expired pending orders: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }
}
