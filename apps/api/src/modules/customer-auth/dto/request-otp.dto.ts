import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class RequestOtpDto {
  @IsString()
  @IsNotEmpty({ message: "Email or phone number is required" })
  @MaxLength(255)
  phone!: string;
}
