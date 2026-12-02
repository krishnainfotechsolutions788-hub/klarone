import { IsIn, IsNotEmpty, IsString } from "class-validator";
import type { PaymentMethod } from "../providers/payment-provider.types";

export class InitiatePaymentDto {
  @IsString()
  @IsNotEmpty({ message: "Order number is required" })
  orderNumber!: string;

  @IsString()
  @IsIn(["COD", "RAZORPAY"], { message: "Unsupported payment method" })
  paymentMethod!: PaymentMethod;
}
