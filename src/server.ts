import "dotenv/config";
import { buildApp } from "./app.js";
import { logger } from "./shared/logger.js";

const start = async () => {
  try {
    const { app } = await buildApp();
    const port = Number(process.env.PORT) || 3000;

    await app.listen({ port, host: "0.0.0.0" });
    logger.info(`Server ready at http://localhost:${port}`);
  } catch (err) {
    logger.error(err);
    process.exit(1);
  }
};

start();
