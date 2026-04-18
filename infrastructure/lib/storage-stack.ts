import * as cdk from "aws-cdk-lib";
import * as s3 from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";

interface StorageStackProps extends cdk.StackProps {
  projectName: string;
  environment: string;
}

export class StorageStack extends cdk.Stack {
  public readonly rawBucket: s3.Bucket;
  public readonly processedBucket: s3.Bucket;
  public readonly athenaResultsBucket: s3.Bucket;

  constructor(scope: Construct, id: string, props: StorageStackProps) {
    super(scope, id, props);

    const { projectName, environment } = props;

    // Raw data bucket (CSV uploads)
    this.rawBucket = new s3.Bucket(this, "RawDataBucket", {
      bucketName: `${projectName}-raw-data-${environment}-${this.account}`,
      versioned: false,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy:
        environment === "prod"
          ? cdk.RemovalPolicy.RETAIN
          : cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: environment !== "prod",
      lifecycleRules: [
        {
          id: "archive-old-data",
          transitions: [
            {
              storageClass: s3.StorageClass.INFREQUENT_ACCESS,
              transitionAfter: cdk.Duration.days(90),
            },
            {
              storageClass: s3.StorageClass.GLACIER,
              transitionAfter: cdk.Duration.days(365),
            },
          ],
        },
      ],
    });

    // Processed data bucket (Parquet)
    this.processedBucket = new s3.Bucket(this, "ProcessedDataBucket", {
      bucketName: `${projectName}-processed-data-${environment}-${this.account}`,
      versioned: false,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy:
        environment === "prod"
          ? cdk.RemovalPolicy.RETAIN
          : cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: environment !== "prod",
    });

    // Athena query results bucket
    this.athenaResultsBucket = new s3.Bucket(this, "AthenaResultsBucket", {
      bucketName: `${projectName}-athena-results-${environment}-${this.account}`,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      lifecycleRules: [
        {
          id: "expire-query-results",
          expiration: cdk.Duration.days(7),
        },
      ],
    });

    // Outputs
    new cdk.CfnOutput(this, "RawBucketName", {
      value: this.rawBucket.bucketName,
      exportName: `${projectName}-raw-bucket-${environment}`,
    });

    new cdk.CfnOutput(this, "ProcessedBucketName", {
      value: this.processedBucket.bucketName,
      exportName: `${projectName}-processed-bucket-${environment}`,
    });

    new cdk.CfnOutput(this, "AthenaResultsBucketName", {
      value: this.athenaResultsBucket.bucketName,
      exportName: `${projectName}-athena-results-bucket-${environment}`,
    });
  }
}
