#!/usr/bin/env node
import "source-map-support/register";
import * as cdk from "aws-cdk-lib";
import { StorageStack } from "../lib/storage-stack";
import { GlueStack } from "../lib/glue-stack";
import { AthenaStack } from "../lib/athena-stack";
import { AuthStack } from "../lib/auth-stack";
import { ApiStack } from "../lib/api-stack";
import { FrontendStack } from "../lib/frontend-stack";

const app = new cdk.App();

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION || "us-east-1",
};

const projectName = app.node.tryGetContext("projectName") || "ecommerce-analytics";
const environment = app.node.tryGetContext("environment") || "dev";

// Stack 1: S3 Buckets
const storageStack = new StorageStack(app, `${projectName}-storage-${environment}`, {
  env,
  projectName,
  environment,
});

// Stack 2: Glue Crawlers & ETL Jobs
const glueStack = new GlueStack(app, `${projectName}-glue-${environment}`, {
  env,
  projectName,
  environment,
  rawBucket: storageStack.rawBucket,
  processedBucket: storageStack.processedBucket,
});
glueStack.addDependency(storageStack);

// Stack 3: Athena Workgroup & Named Queries
const athenaStack = new AthenaStack(app, `${projectName}-athena-${environment}`, {
  env,
  projectName,
  environment,
  resultsBucket: storageStack.athenaResultsBucket,
  databaseName: glueStack.databaseName,
});
athenaStack.addDependency(glueStack);

// Stack 4: Cognito Authentication
const authStack = new AuthStack(app, `${projectName}-auth-${environment}`, {
  env,
  projectName,
  environment,
});

// Stack 5: API Gateway + Lambda
const apiStack = new ApiStack(app, `${projectName}-api-${environment}`, {
  env,
  projectName,
  environment,
  userPool: authStack.userPool,
  databaseName: glueStack.databaseName,
  athenaWorkgroup: athenaStack.workgroupName,
  resultsBucket: storageStack.athenaResultsBucket,
  processedBucket: storageStack.processedBucket,
});
apiStack.addDependency(athenaStack);
apiStack.addDependency(authStack);

// Stack 6: Frontend Hosting
const frontendStack = new FrontendStack(app, `${projectName}-frontend-${environment}`, {
  env,
  projectName,
  environment,
});

app.synth();
