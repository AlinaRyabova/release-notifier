import fastify from "fastify";
import { PrismaClient } from "@prisma/client";
import { logger } from "./shared/logger.js";
import { GitHubClient } from "./modules/github/github.client.js";
import { SubscriptionsRepository } from "./modules/subscriptions/subscriptions.repository.js";
import { SubscriptionsService } from "./modules/subscriptions/subscriptions.service.js";
import { subscriptionRoutes } from "./modules/subscriptions/subscriptions.routes.js";
import { MailerService } from "./infrastructure/mailer/mailer.service.js";
import { startScanner } from "./infrastructure/scheduler/scanner.job.js";

export async function buildApp() {
  const app = fastify({ logger: false }); // Ми використовуємо свій pino logger
  const prisma = new PrismaClient();

  // Перевірка підключення (опціонально для дебагу)
  try {
    await prisma.$connect();
    console.log("Successfully connected to database");
  } catch (e) {
    console.error("Failed to connect to DB", e);
  }

  // Ініціалізація шарів (DI)
  const githubClient = new GitHubClient(process.env.GITHUB_TOKEN);
  const repository = new SubscriptionsRepository(prisma);
  const service = new SubscriptionsService(repository, githubClient);
  const mailer = new MailerService();

  app.register(subscriptionRoutes, { service, prefix: "/" });

  startScanner(service, githubClient, mailer);

  return { app, prisma };
}
