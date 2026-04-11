import { PrismaClient } from "@prisma/client";

export class SubscriptionsRepository {
  constructor(private prisma: PrismaClient) {}

  async create(email: string, repository: string, lastSeenTag: string | null) {
    return this.prisma.subscription.upsert({
      where: { email_repository: { email, repository } },
      update: { isActive: false },
      create: { email, repository, lastSeenTag, isActive: false },
    });
  }

  async findByToken(token: string) {
    return this.prisma.subscription.findUnique({ where: { token } });
  }

  async activate(id: number) {
    return this.prisma.subscription.update({
      where: { id },
      data: { isActive: true },
    });
  }

  async updateLastTag(id: number, tag: string) {
    return this.prisma.subscription.update({
      where: { id },
      data: { lastSeenTag: tag },
    });
  }

  async deleteByToken(token: string) {
    return this.prisma.subscription.delete({ where: { token } });
  }

  async findActive() {
    return this.prisma.subscription.findMany({ where: { isActive: true } });
  }

  async findByEmail(email: string) {
    return this.prisma.subscription.findMany({
      where: { email, isActive: true },
    });
  }
}
