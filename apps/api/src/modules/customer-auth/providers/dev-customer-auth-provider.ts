import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from "@nestjs/common";
import { randomInt, randomUUID } from "node:crypto";
import type {
  CustomerAuthProvider,
  CustomerOtpRequestResult,
  CustomerOtpVerificationInput,
} from "./customer-auth-provider";
import type { VerifiedCustomerIdentity } from "../types/customer-identity.types";

import { PrismaService } from "../../../database/prisma.service";

interface StoredOtpChallenge {
  identifier: string;
  isEmail: boolean;
  code: string;
  attempts: number;
}

const MAX_OTP_ATTEMPTS = 5;
const OTP_CHALLENGE_PREFIX = "klarone:otp:";

@Injectable()
export class DevCustomerAuthProvider
  implements CustomerAuthProvider
{
  readonly providerName = "DEV_OTP";

  private readonly logger = new Logger(DevCustomerAuthProvider.name);
  private readonly demoOtp = "123456";
  private readonly challengeLifetimeMs = 5 * 60 * 1000;

  constructor(private readonly prisma: PrismaService) {}

  async requestOtp(
    identifier: string,
  ): Promise<CustomerOtpRequestResult> {
    const { normalized, isEmail } =
      this.normalizeIdentifier(identifier);

    const isProd = process.env.NODE_ENV === "production";

    if (!isEmail && isProd && !process.env.SMS_PROVIDER_API_KEY) {
      throw new ServiceUnavailableException(
        "Phone OTP login is temporarily unavailable. Please sign in with email or Google.",
      );
    }

    const challengeId = randomUUID();
    const generatedOtp = isEmail
      ? randomInt(100000, 1000000).toString()
      : (isProd
          ? randomInt(100000, 1000000).toString()
          : this.demoOtp);

    const payload: StoredOtpChallenge = {
      identifier: normalized,
      isEmail,
      code: generatedOtp,
      attempts: 0,
    };

    const expiresAt = new Date(Date.now() + this.challengeLifetimeMs);

    await this.prisma.verification.create({
      data: {
        id: challengeId,
        identifier: `${OTP_CHALLENGE_PREFIX}${challengeId}`,
        value: JSON.stringify(payload),
        expiresAt,
      },
    });

    if (!isProd) {
      this.logger.debug(
        `[Customer Auth OTP] Sent to: ${normalized} | Code: ${generatedOtp}`,
      );
    }

    // Dispatch real email via Resend if email identifier (fire-and-forget in background so UI responds instantly)
    if (isEmail) {
      void (async () => {
        try {
          const resendApiKey = process.env.RESEND_API_KEY;
          if (!resendApiKey) {
            if (!isProd) {
              this.logger.debug(
                `[Resend Dev] No RESEND_API_KEY set. Development OTP for ${normalized}: ${generatedOtp}`,
              );
            }
            return;
          }
          const { Resend } = await import("resend");
          const resend = new Resend(resendApiKey);
          const fromEmail = process.env.RESEND_FROM_EMAIL || "Klarone <admin@klarone.in>";

          const res = await resend.emails.send({
            from: fromEmail,
            to: normalized,
            subject: `${generatedOtp} is your Klarone verification code`,
            html: `
              <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
                <h2 style="color: #0f172a; margin-top: 0;">Sign in to Klarone</h2>
                <p style="color: #475569; font-size: 15px;">Use the verification code below to complete your login:</p>
                <div style="background-color: #f1f5f9; padding: 16px; border-radius: 12px; text-align: center; margin: 24px 0;">
                  <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #0f172a;">${generatedOtp}</span>
                </div>
                <p style="color: #94a3b8; font-size: 13px;">This code will expire in 5 minutes. If you did not request this, you can safely ignore this email.</p>
              </div>
            `,
          });
          if (res.error) {
            this.logger.error(`[Resend Error] Failed to send email OTP: ${JSON.stringify(res.error)}`);
          } else {
            this.logger.log(`[Resend Live] Verification email delivered to ${this.maskEmail(normalized)}. ID: ${res.data?.id}`);
          }
        } catch (mailErr) {
          this.logger.error(`[Resend Error] Exception sending email OTP: ${String(mailErr)}`);
        }
      })();
    }

    return {
      challengeId,
      expiresInSeconds: this.challengeLifetimeMs / 1000,
      maskedPhone: isEmail
        ? this.maskEmail(normalized)
        : this.maskPhone(normalized),
    };
  }

  async verifyOtp(
    input: CustomerOtpVerificationInput,
  ): Promise<VerifiedCustomerIdentity> {
    const challengeKey = `${OTP_CHALLENGE_PREFIX}${input.challengeId}`;
    const record = await this.prisma.verification.findFirst({
      where: {
        identifier: challengeKey,
      },
    });

    if (!record) {
      throw new UnauthorizedException(
        "Invalid or expired verification challenge",
      );
    }

    if (record.expiresAt.getTime() < Date.now()) {
      await this.prisma.verification.delete({ where: { id: record.id } }).catch(() => undefined);
      throw new UnauthorizedException(
        "Invalid or expired verification code",
      );
    }

    let challenge: StoredOtpChallenge;
    try {
      challenge = JSON.parse(record.value) as StoredOtpChallenge;
    } catch {
      await this.prisma.verification.delete({ where: { id: record.id } }).catch(() => undefined);
      throw new UnauthorizedException("Invalid verification challenge");
    }

    const { normalized } =
      this.normalizeIdentifier(input.phone);

    if (challenge.identifier !== normalized) {
      throw new UnauthorizedException(
        "Verification code does not match provided identifier",
      );
    }

    if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
      await this.prisma.verification.delete({ where: { id: record.id } }).catch(() => undefined);
      throw new UnauthorizedException(
        "Too many failed verification attempts. Please request a new code.",
      );
    }

    const inputCode = input.code.trim();
    const isProd = process.env.NODE_ENV === "production";
    let isCodeValid = inputCode === challenge.code;

    // Allow demo fallback ONLY in local development for mock phone numbers
    if (!isCodeValid && !isProd && !challenge.isEmail) {
      isCodeValid = inputCode === "123456" || inputCode === "1234";
    }

    // Check if code was generated and saved by Better Auth in verification table (exact-match identifier)
    if (!isCodeValid) {
      try {
        const matchingVerification = await this.prisma.verification.findFirst({
          where: {
            identifier: {
              in: [
                normalized,
                `sign-in-otp-${normalized}`,
                `email-verification-otp-${normalized}`,
              ],
            },
            value: inputCode,
            expiresAt: {
              gt: new Date(),
            },
          },
        });
        if (matchingVerification) {
          isCodeValid = true;
          await this.prisma.verification.delete({
            where: { id: matchingVerification.id },
          });
        }
      } catch (err) {
        this.logger.warn(`[CustomerAuth] Better Auth verification check note: ${String(err)}`);
      }
    }

    if (!isCodeValid) {
      const nextAttempts = challenge.attempts + 1;
      if (nextAttempts >= MAX_OTP_ATTEMPTS) {
        await this.prisma.verification.delete({ where: { id: record.id } }).catch(() => undefined);
        throw new UnauthorizedException(
          "Too many failed verification attempts. Please request a new code.",
        );
      }

      await this.prisma.verification.update({
        where: { id: record.id },
        data: {
          value: JSON.stringify({
            ...challenge,
            attempts: nextAttempts,
          }),
        },
      });

      throw new UnauthorizedException("Invalid verification code");
    }

    // Delete challenge after successful verification (single-use)
    await this.prisma.verification.delete({ where: { id: record.id } }).catch(() => undefined);

    return {
      provider: this.providerName,
      externalAuthId: normalized,
      identifierType: challenge.isEmail ? "EMAIL" : "PHONE",
      identifierValue: normalized,
      firstName: null,
      lastName: null,
      email: challenge.isEmail ? normalized : null,
      phone: challenge.isEmail ? null : normalized,
      metadata: {
        source: isProd ? "production" : "development",
        otpMode: challenge.isEmail ? "email" : "sms",
      },
    };
  }

  private normalizeIdentifier(
    input: string,
  ): { normalized: string; isEmail: boolean } {
    const trimmed = (input || "").trim();

    if (!trimmed) {
      throw new BadRequestException(
        "Email or phone number is required",
      );
    }

    if (trimmed.includes("@")) {
      return {
        normalized: trimmed.toLowerCase(),
        isEmail: true,
      };
    }

    const normalizedPhone = trimmed.replace(/[^\d+]/g, "");
    if (!normalizedPhone) {
      throw new BadRequestException(
        "Please provide a valid email or phone number",
      );
    }

    return {
      normalized: normalizedPhone,
      isEmail: false,
    };
  }

  private maskEmail(email: string): string {
    const [user, domain] = email.split("@");
    if (!user || !domain) return email;
    if (user.length <= 2) return `${user[0]}*@${domain}`;
    return `${user.slice(0, 2)}${"*".repeat(Math.max(1, user.length - 2))}@${domain}`;
  }

  private maskPhone(phone: string): string {
    if (phone.length <= 4) {
      return phone;
    }

    const visibleDigits = 4;
    const hiddenCount = phone.length - visibleDigits;

    return `${"*".repeat(hiddenCount)}${phone.slice(-visibleDigits)}`;
  }
}
