import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Request, Response } from "express";

interface PrismaErrorLike {
  code?: string;
  meta?: Record<string, unknown>;
  message?: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === "string") {
        response.status(status).json({
          statusCode: status,
          message: exceptionResponse,
          path: request.url,
          timestamp: new Date().toISOString(),
        });
        return;
      }

      response.status(status).json({
        statusCode: status,
        ...(typeof exceptionResponse === "object" && exceptionResponse !== null
          ? exceptionResponse
          : { message: exception.message }),
        path: request.url,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Map known Prisma error codes to proper HTTP statuses
    const prismaErr = exception as PrismaErrorLike | null;
    if (prismaErr && typeof prismaErr.code === "string" && prismaErr.code.startsWith("P")) {
      const mapped = this.mapPrismaError(prismaErr);
      if (mapped) {
        this.logger.warn(
          `Prisma ${prismaErr.code} on ${request.method} ${request.url}: ${mapped.message}`,
        );
        response.status(mapped.status).json({
          statusCode: mapped.status,
          error: mapped.error,
          message: mapped.message,
          path: request.url,
          timestamp: new Date().toISOString(),
        });
        return;
      }
    }

    const message =
      exception instanceof Error ? exception.message : "Internal server error";
    const stack = exception instanceof Error ? exception.stack : undefined;

    this.logger.error(
      `Unhandled exception on ${request.method} ${request.url}: ${message}`,
      stack,
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: "Internal Server Error",
      message:
        process.env.NODE_ENV === "production"
          ? "An unexpected error occurred"
          : message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }

  private mapPrismaError(
    err: PrismaErrorLike,
  ): { status: number; error: string; message: string } | null {
    switch (err.code) {
      case "P2002": {
        const target = Array.isArray(err.meta?.target)
          ? (err.meta?.target as string[]).join(", ")
          : undefined;
        return {
          status: HttpStatus.CONFLICT,
          error: "Conflict",
          message: target
            ? `A record with this ${target} already exists.`
            : "A record with this unique value already exists.",
        };
      }
      case "P2003":
        return {
          status: HttpStatus.BAD_REQUEST,
          error: "Bad Request",
          message:
            "Operation failed because a referenced record does not exist or is in use.",
        };
      case "P2025":
        return {
          status: HttpStatus.NOT_FOUND,
          error: "Not Found",
          message: "The requested record was not found.",
        };
      case "P2023":
        return {
          status: HttpStatus.BAD_REQUEST,
          error: "Bad Request",
          message: "Invalid identifier or input format.",
        };
      default:
        return null;
    }
  }
}
