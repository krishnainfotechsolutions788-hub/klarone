import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class VerifyOtpDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  challengeId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  phone!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(16)
  code!: string;
}
