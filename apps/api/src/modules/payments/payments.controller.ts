import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";

import { CurrentCustomer } from "../customer-auth/current-customer.decorator";
import { CustomerAuthGuard } from "../customer-auth/guards/customer-auth.guard";
import type { AuthenticatedCustomer } from "../customer-auth/types/customer-session.types";
import { InitiatePaymentDto } from "./dto/initiate-payment.dto";
import { VerifyRazorpayPaymentDto } from "./dto/verify-razorpay-payment.dto";
import { PaymentsService } from "./payments.service";

type RawBodyRequest = Request & { rawBody?: Buffer };

@Controller("payments")
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
  ) {}

  @Post("initiate")
  @UseGuards(CustomerAuthGuard)
  async initiatePayment(
    @CurrentCustomer()
    customer: AuthenticatedCustomer,
    @Body()
    body: InitiatePaymentDto,
  ) {
    return this.paymentsService.initiatePayment(
      customer,
      body,
    );
  }

  @Post("razorpay/verify")
  @UseGuards(CustomerAuthGuard)
  async verifyRazorpayPayment(
    @CurrentCustomer()
    customer: AuthenticatedCustomer,
    @Body()
    body: VerifyRazorpayPaymentDto,
  ) {
    return this.paymentsService.verifyRazorpayPayment(
      customer,
      body,
    );
  }

  @Post("razorpay/webhook")
  @HttpCode(HttpStatus.OK)
  async handleRazorpayWebhook(
    @Req() req: RawBodyRequest,
    @Headers("x-razorpay-signature") signature: string | undefined,
    @Headers("x-razorpay-event-id") eventId: string | undefined,
    @Body() body: Record<string, unknown>,
  ) {
    const rawBody =
      req.rawBody && Buffer.isBuffer(req.rawBody)
        ? req.rawBody
        : Buffer.from(JSON.stringify(body ?? {}), "utf8");

    return this.paymentsService.handleRazorpayWebhook(
      rawBody,
      signature,
      eventId,
      body ?? {},
    );
  }
}
