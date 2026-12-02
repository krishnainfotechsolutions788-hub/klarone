import { Type } from "class-transformer";
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
  ValidateNested,
} from "class-validator";

export class CheckoutQuoteItemInput {
  @IsString()
  @IsNotEmpty()
  variantId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;
}

export class CheckoutQuoteDto {
  @IsArray()
  @ArrayMinSize(1, { message: "At least one checkout item is required" })
  @ValidateNested({ each: true })
  @Type(() => CheckoutQuoteItemInput)
  items!: CheckoutQuoteItemInput[];
}
