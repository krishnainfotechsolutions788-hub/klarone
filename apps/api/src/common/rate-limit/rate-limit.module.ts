import { Global, Module } from "@nestjs/common";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";

@Global()
@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: "default",
        ttl: 60_000,
        limit: 60,
      },
    ]),
  ],
  providers: [ThrottlerGuard],
  exports: [ThrottlerModule, ThrottlerGuard],
})
export class RateLimitModule {}
