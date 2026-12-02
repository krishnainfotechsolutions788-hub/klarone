import { Test, TestingModule } from "@nestjs/testing";
import type { Response } from "express";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { PrismaService } from "./database/prisma.service";

describe("AppController", () => {
  let appController: AppController;
  const mockPrisma = {
    $queryRaw: jest.fn().mockResolvedValue([{ "?column?": 1 }]),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe("root", () => {
    it('should send "Klarone API" when no error query is present', () => {
      const send = jest.fn();
      const res = { send } as unknown as Response;
      appController.getHello(undefined, res);
      expect(send).toHaveBeenCalledWith("Klarone API");
    });

    it("should return OK health payload", () => {
      const health = appController.getHealth();
      expect(health.status).toBe("OK");
      expect(health.message).toBe("Your API is running");
      expect(typeof health.timestamp).toBe("string");
    });

    it("should return database ok on /health/db", async () => {
      await expect(appController.getDatabaseHealth()).resolves.toEqual({
        database: "ok",
      });
    });
  });
});
