import * as cdk from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { StorageStack } from "../lib/storage-stack";
import { AuthStack } from "../lib/auth-stack";

describe("StorageStack", () => {
  const app = new cdk.App();
  const stack = new StorageStack(app, "TestStorageStack", {
    projectName: "test-ecommerce",
    environment: "test",
  });
  const template = Template.fromStack(stack);

  test("creates 3 S3 buckets", () => {
    template.resourceCountIs("AWS::S3::Bucket", 3);
  });

  test("raw bucket has lifecycle rules", () => {
    template.hasResourceProperties("AWS::S3::Bucket", {
      LifecycleConfiguration: {
        Rules: [
          {
            Id: "archive-old-data",
            Status: "Enabled",
          },
        ],
      },
    });
  });

  test("all buckets block public access", () => {
    template.allResourcesProperties("AWS::S3::Bucket", {
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        BlockPublicPolicy: true,
        IgnorePublicAcls: true,
        RestrictPublicBuckets: true,
      },
    });
  });
});

describe("AuthStack", () => {
  const app = new cdk.App();
  const stack = new AuthStack(app, "TestAuthStack", {
    projectName: "test-ecommerce",
    environment: "test",
  });
  const template = Template.fromStack(stack);

  test("creates Cognito User Pool", () => {
    template.resourceCountIs("AWS::Cognito::UserPool", 1);
  });

  test("creates User Pool Client", () => {
    template.resourceCountIs("AWS::Cognito::UserPoolClient", 1);
  });

  test("user pool requires email", () => {
    template.hasResourceProperties("AWS::Cognito::UserPool", {
      AutoVerifiedAttributes: ["email"],
    });
  });
});
