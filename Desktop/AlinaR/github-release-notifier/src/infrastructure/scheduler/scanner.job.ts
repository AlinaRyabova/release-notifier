import cron from "node-cron";
import { SubscriptionsService } from "../../modules/subscriptions/subscriptions.service.js";
import { GitHubClient } from "../../modules/github/github.client.js";
import { MailerService } from "../mailer/mailer.service.js";
import { logger } from "../../shared/logger.js";

export function startScanner(
  service: SubscriptionsService,
  github: GitHubClient,
  mailer: MailerService,
) {
  cron.schedule("* * * * *", async () => {
    logger.info("Running release check cycle...");
    const subscriptions = await service.getActiveForScanner();

    for (const sub of subscriptions) {
      try {
        const latestTag = await github.getLatestRelease(sub.repository);

        if (latestTag && latestTag !== sub.lastSeenTag) {
          logger.info(
            `Update found for ${sub.repository}: ${sub.lastSeenTag} -> ${latestTag}`,
          );

          await mailer.sendReleaseNotification(
            sub.email,
            sub.repository,
            latestTag,
          );
          await service.updateSubscriptionTag(sub.id, latestTag);
        }
      } catch (err) {
        logger.error(`Error checking ${sub.repository}: ${err}`);
      }
    }
  });
}
