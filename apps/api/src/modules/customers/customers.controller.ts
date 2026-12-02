import {
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  Param,
  UseGuards,
} from "@nestjs/common";
import { CurrentCustomer } from "../customer-auth/current-customer.decorator";
import { CustomerAuthGuard } from "../customer-auth/guards/customer-auth.guard";
import type { AuthenticatedCustomer } from "../customer-auth/types/customer-session.types";
import { CustomersService } from "./customers.service";

@Controller("customers")
@UseGuards(CustomerAuthGuard)
export class CustomersController {
  constructor(
    private readonly customersService: CustomersService,
  ) {}

  @Get(":userAccountId")
  async findById(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Param("userAccountId") userAccountId: string,
  ) {
    const trimmed = (userAccountId ?? "").trim();
    if (!/^\d+$/.test(trimmed)) {
      throw new BadRequestException("userAccountId must be a valid positive integer");
    }

    const requestedId = BigInt(trimmed);
    if (requestedId <= 0n) {
      throw new BadRequestException("userAccountId must be a valid positive integer");
    }

    const authenticatedUserAccountId = BigInt(customer.userAccountId);
    if (requestedId !== authenticatedUserAccountId) {
      throw new ForbiddenException("You do not have access to this customer profile");
    }

    return this.customersService.findById(requestedId);
  }
}
