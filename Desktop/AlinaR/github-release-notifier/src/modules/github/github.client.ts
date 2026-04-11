import axios, { AxiosInstance, AxiosError } from "axios";
import { logger } from "../../shared/logger.js";

export class GitHubClient {
  private client: AxiosInstance;

  constructor(token?: string) {
    this.client = axios.create({
      baseURL: "https://api.github.com",
      headers: {
        Accept: "application/vnd.github.v3+json",
        ...(token ? { Authorization: `token ${token}` } : {}),
      },
    });
  }

  async getLatestRelease(repo: string): Promise<string | null> {
    try {
      return await this.executeWithRetry(async () => {
        const { data } = await this.client.get(
          `/repos/${repo}/releases/latest`,
        );
        return data.tag_name;
      });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  async repositoryExists(repo: string): Promise<boolean> {
    try {
      await this.executeWithRetry(() => this.client.get(`/repos/${repo}`));
      return true;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return false;
      }
      throw error;
    }
  }

  private async executeWithRetry<T>(
    fn: () => Promise<T>,
    retries = 3,
    delay = 1000,
  ): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 429 &&
        retries > 0
      ) {
        const retryAfter = error.response.headers["retry-after"];
        const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : delay;

        logger.warn(`GitHub Rate Limit hit. Retrying in ${waitTime}ms...`);
        await new Promise((res) => setTimeout(res, waitTime));

        return this.executeWithRetry(fn, retries - 1, delay * 2);
      }
      throw error;
    }
  }
}
