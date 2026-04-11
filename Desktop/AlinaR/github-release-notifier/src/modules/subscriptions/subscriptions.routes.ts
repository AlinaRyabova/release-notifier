import { FastifyInstance } from "fastify";
import { SubscriptionsService } from "./subscriptions.service.js";

export async function subscriptionRoutes(
  fastify: FastifyInstance,
  options: { service: SubscriptionsService },
) {
  const { service } = options;

  fastify.post("/api/subscribe", async (request, reply) => {
    const { email, repository } = request.body as any;
    const sub = await service.subscribe(email, repository);
    return reply
      .code(201)
      .send({ message: "Check your email", token: sub.token });
  });

  fastify.get("/api/confirm/:token", async (request, reply) => {
    const { token } = request.params as { token: string };
    await service.confirm(token);
    return reply.send({ message: "Subscription confirmed!" });
  });

  fastify.get("/api/unsubscribe/:token", async (request, reply) => {
    const { token } = request.params as { token: string };
    await service.unsubscribe(token);
    return reply.send({ message: "Unsubscribed successfully" });
  });

  fastify.get("/api/subscriptions", async (request) => {
    const { email } = request.query as { email: string };
    return await service.getSubscriptionsByEmail(email);
  });
}
