import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { RecommendationsService } from "./recommendations.service";
import type { StartRecommendationDto } from "./dto/start-recommendation.dto";

@Controller("recommendations")
export class RecommendationsController {
  constructor(
    private readonly recommendationsService: RecommendationsService,
  ) {}

  @Post("start")
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async startRecommendation(
    @Body() input: StartRecommendationDto,
  ) {
    return this.recommendationsService.startRecommendation(input);
  }
}
