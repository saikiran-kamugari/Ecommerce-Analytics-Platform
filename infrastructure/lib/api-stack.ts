import * as cdk from "aws-cdk-lib";
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as cognito from "aws-cdk-lib/aws-cognito";
import * as iam from "aws-cdk-lib/aws-iam";
import * as s3 from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";
import * as path from "path";

interface ApiStackProps extends cdk.StackProps {
  projectName: string;
  environment: string;
  userPool: cognito.UserPool;
  databaseName: string;
  athenaWorkgroup: string;
  resultsBucket: s3.Bucket;
  processedBucket: s3.Bucket;
}

export class ApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    const {
      projectName,
      environment,
      userPool,
      databaseName,
      athenaWorkgroup,
      resultsBucket,
      processedBucket,
    } = props;

    // Lambda execution role
    const lambdaRole = new iam.Role(this, "LambdaRole", {
      roleName: `${projectName}-lambda-role-${environment}`,
      assumedBy: new iam.ServicePrincipal("lambda.amazonaws.com"),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName(
          "service-role/AWSLambdaBasicExecutionRole"
        ),
      ],
    });

    // Athena permissions
    lambdaRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          "athena:StartQueryExecution",
          "athena:GetQueryExecution",
          "athena:GetQueryResults",
          "athena:StopQueryExecution",
        ],
        resources: [
          `arn:aws:athena:${this.region}:${this.account}:workgroup/${athenaWorkgroup}`,
        ],
      })
    );

    // Glue catalog permissions
    lambdaRole.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          "glue:GetDatabase",
          "glue:GetTable",
          "glue:GetTables",
          "glue:GetPartitions",
        ],
        resources: [
          `arn:aws:glue:${this.region}:${this.account}:catalog`,
          `arn:aws:glue:${this.region}:${this.account}:database/${databaseName}`,
          `arn:aws:glue:${this.region}:${this.account}:table/${databaseName}/*`,
        ],
      })
    );

    // S3 permissions
    resultsBucket.grantReadWrite(lambdaRole);
    processedBucket.grantRead(lambdaRole);

    // Query API Lambda
    const queryApiLambda = new lambda.Function(this, "QueryApiLambda", {
      functionName: `${projectName}-query-api-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: "index.handler",
      code: lambda.Code.fromAsset(path.join(__dirname, "../lambda/query-api")),
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
      environment: {
        DATABASE_NAME: databaseName,
        WORKGROUP: athenaWorkgroup,
        RESULTS_BUCKET: resultsBucket.bucketName,
        ENVIRONMENT: environment,
      },
    });

    // API Gateway
    const api = new apigateway.RestApi(this, "AnalyticsApi", {
      restApiName: `${projectName}-api-${environment}`,
      description: "E-Commerce Analytics API",
      deployOptions: {
        stageName: "prod",
        throttlingRateLimit: 100,
        throttlingBurstLimit: 200,
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [
          "Content-Type",
          "Authorization",
          "X-Amz-Date",
          "X-Api-Key",
        ],
      },
    });

    // Cognito Authorizer
    const authorizer = new apigateway.CognitoUserPoolsAuthorizer(
      this,
      "CognitoAuthorizer",
      {
        cognitoUserPools: [userPool],
        authorizerName: `${projectName}-authorizer`,
        identitySource: "method.request.header.Authorization",
      }
    );

    const authMethodOptions: apigateway.MethodOptions = {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    };

    // Integration
    const lambdaIntegration = new apigateway.LambdaIntegration(queryApiLambda);

    // Routes
    const analytics = api.root.addResource("analytics");

    const overview = analytics.addResource("overview");
    overview.addMethod("GET", lambdaIntegration, authMethodOptions);

    const revenue = analytics.addResource("revenue");
    revenue.addMethod("GET", lambdaIntegration, authMethodOptions);

    const products = analytics.addResource("products");
    products.addMethod("GET", lambdaIntegration, authMethodOptions);

    const customers = analytics.addResource("customers");
    customers.addMethod("GET", lambdaIntegration, authMethodOptions);

    const geo = analytics.addResource("geo");
    geo.addMethod("GET", lambdaIntegration, authMethodOptions);

    // Outputs
    new cdk.CfnOutput(this, "ApiEndpoint", {
      value: api.url,
      exportName: `${projectName}-api-endpoint-${environment}`,
    });
  }
}
