import * as cdk from "aws-cdk-lib";
import * as glue from "aws-cdk-lib/aws-glue";
import * as iam from "aws-cdk-lib/aws-iam";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as s3deploy from "aws-cdk-lib/aws-s3-deployment";
import { Construct } from "constructs";
import * as path from "path";

interface GlueStackProps extends cdk.StackProps {
  projectName: string;
  environment: string;
  rawBucket: s3.Bucket;
  processedBucket: s3.Bucket;
}

export class GlueStack extends cdk.Stack {
  public readonly databaseName: string;

  constructor(scope: Construct, id: string, props: GlueStackProps) {
    super(scope, id, props);

    const { projectName, environment, rawBucket, processedBucket } = props;
    this.databaseName = `${projectName}_${environment}_db`;

    // Glue Database
    const database = new glue.CfnDatabase(this, "GlueDatabase", {
      catalogId: this.account,
      databaseInput: {
        name: this.databaseName,
        description: "E-Commerce Analytics Data Catalog",
      },
    });

    // IAM Role for Glue
    const glueRole = new iam.Role(this, "GlueRole", {
      roleName: `${projectName}-glue-role-${environment}`,
      assumedBy: new iam.ServicePrincipal("glue.amazonaws.com"),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName(
          "service-role/AWSGlueServiceRole"
        ),
      ],
    });

    rawBucket.grantRead(glueRole);
    processedBucket.grantReadWrite(glueRole);

    // S3 bucket for Glue scripts
    const scriptBucket = new s3.Bucket(this, "GlueScriptsBucket", {
      bucketName: `${projectName}-glue-scripts-${environment}-${this.account}`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // Upload Glue scripts to S3
    new s3deploy.BucketDeployment(this, "DeployGlueScripts", {
      sources: [s3deploy.Source.asset(path.join(__dirname, "../glue-scripts"))],
      destinationBucket: scriptBucket,
      destinationKeyPrefix: "scripts/",
    });

    scriptBucket.grantRead(glueRole);

    // --- Crawlers ---

    // Orders Crawler
    new glue.CfnCrawler(this, "OrdersCrawler", {
      name: `${projectName}-orders-crawler-${environment}`,
      role: glueRole.roleArn,
      databaseName: this.databaseName,
      targets: {
        s3Targets: [{ path: `s3://${rawBucket.bucketName}/orders/` }],
      },
      tablePrefix: "raw_",
      schemaChangePolicy: {
        updateBehavior: "UPDATE_IN_DATABASE",
        deleteBehavior: "DEPRECATE_IN_DATABASE",
      },
      schedule: { scheduleExpression: "cron(0 */6 * * ? *)" },
    });

    // Users Crawler
    new glue.CfnCrawler(this, "UsersCrawler", {
      name: `${projectName}-users-crawler-${environment}`,
      role: glueRole.roleArn,
      databaseName: this.databaseName,
      targets: {
        s3Targets: [{ path: `s3://${rawBucket.bucketName}/users/` }],
      },
      tablePrefix: "raw_",
      schemaChangePolicy: {
        updateBehavior: "UPDATE_IN_DATABASE",
        deleteBehavior: "DEPRECATE_IN_DATABASE",
      },
    });

    // Products Crawler
    new glue.CfnCrawler(this, "ProductsCrawler", {
      name: `${projectName}-products-crawler-${environment}`,
      role: glueRole.roleArn,
      databaseName: this.databaseName,
      targets: {
        s3Targets: [{ path: `s3://${rawBucket.bucketName}/products/` }],
      },
      tablePrefix: "raw_",
      schemaChangePolicy: {
        updateBehavior: "UPDATE_IN_DATABASE",
        deleteBehavior: "DEPRECATE_IN_DATABASE",
      },
    });

    // Processed Data Crawler
    new glue.CfnCrawler(this, "ProcessedCrawler", {
      name: `${projectName}-processed-crawler-${environment}`,
      role: glueRole.roleArn,
      databaseName: this.databaseName,
      targets: {
        s3Targets: [{ path: `s3://${processedBucket.bucketName}/enriched/` }],
      },
      tablePrefix: "processed_",
      schemaChangePolicy: {
        updateBehavior: "UPDATE_IN_DATABASE",
        deleteBehavior: "DEPRECATE_IN_DATABASE",
      },
    });

    // --- ETL Job ---
    new glue.CfnJob(this, "EtlJob", {
      name: `${projectName}-etl-job-${environment}`,
      role: glueRole.roleArn,
      command: {
        name: "glueetl",
        scriptLocation: `s3://${scriptBucket.bucketName}/scripts/etl_transform.py`,
        pythonVersion: "3",
      },
      defaultArguments: {
        "--job-language": "python",
        "--job-bookmark-option": "job-bookmark-enable",
        "--TempDir": `s3://${scriptBucket.bucketName}/temp/`,
        "--DATABASE_NAME": this.databaseName,
        "--RAW_BUCKET": rawBucket.bucketName,
        "--PROCESSED_BUCKET": processedBucket.bucketName,
        "--enable-metrics": "true",
        "--enable-continuous-cloudwatch-log": "true",
      },
      glueVersion: "4.0",
      numberOfWorkers: 2,
      workerType: "G.1X",
      timeout: 30,
      maxRetries: 1,
    });

    // Outputs
    new cdk.CfnOutput(this, "DatabaseName", {
      value: this.databaseName,
      exportName: `${projectName}-database-name-${environment}`,
    });
  }
}
