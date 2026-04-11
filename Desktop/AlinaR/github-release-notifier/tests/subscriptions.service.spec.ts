import { SubscriptionsService } from "../src/modules/subscriptions/subscriptions.service.js";
import { jest, describe, it, expect, beforeEach } from "@jest/globals";

describe("SubscriptionsService", () => {
  let service: SubscriptionsService;
  let mockRepo: any;
  let mockGithub: any;

  beforeEach(() => {
    mockRepo = {
      create: jest.fn(),
      findAll: jest.fn(),
    };
    mockGithub = {
      repositoryExists: jest.fn(),
      getLatestRelease: jest.fn(),
    };
    service = new SubscriptionsService(mockRepo, mockGithub);
  });

  it("should throw 400 if repository format is invalid", async () => {
    await expect(
      service.subscribe("test@mail.com", "invalid-format"),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("should throw 404 if repository does not exist on GitHub", async () => {
    mockGithub.repositoryExists.mockResolvedValue(false);

    await expect(
      service.subscribe("test@mail.com", "owner/repo"),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("should successfully create a subscription if all checks pass", async () => {
    mockGithub.repositoryExists.mockResolvedValue(true);
    mockGithub.getLatestRelease.mockResolvedValue("v1.0.0");
    mockRepo.create.mockResolvedValue({
      id: 1,
      email: "test@mail.com",
      repository: "owner/repo",
    });

    const result = await service.subscribe("test@mail.com", "owner/repo");

    expect(mockRepo.create).toHaveBeenCalledWith(
      "test@mail.com",
      "owner/repo",
      "v1.0.0",
    );
    expect(result).toHaveProperty("id");
  });
});
