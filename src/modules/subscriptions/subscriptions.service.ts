import { SubscriptionsRepository } from "./subscriptions.repository.js";
import { GitHubClient } from "../github/github.client.js";

export class SubscriptionsService {
  constructor(
    private repository: SubscriptionsRepository,
    private githubClient: GitHubClient,
  ) {}

  async subscribe(email: string, repo: string) {
    const repoRegex = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9-._]+$/;
    if (!repoRegex.test(repo)) {
      throw { status: 400, message: "Invalid repository format" };
    }

    const exists = await this.githubClient.repositoryExists(repo);
    if (!exists) {
      throw { status: 404, message: "Repository not found" };
    }

    const latestTag = await this.githubClient.getLatestRelease(repo);
    return this.repository.create(email, repo, latestTag);
  }

  async updateSubscriptionTag(id: number, newTag: string) {
    return this.repository.updateLastTag(id, newTag);
  }

  async confirm(token: string) {
    const sub = await this.repository.findByToken(token);
    if (!sub) throw { status: 404, message: "Invalid token" };
    return this.repository.activate(sub.id);
  }

  async unsubscribe(token: string) {
    return this.repository.deleteByToken(token);
  }

  async getSubscriptionsByEmail(email: string) {
    return this.repository.findByEmail(email);
  }

  async getActiveForScanner() {
    return this.repository.findActive();
  }
}
