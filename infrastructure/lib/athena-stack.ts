import * as cdk from "aws-cdk-lib";
import * as athena from "aws-cdk-lib/aws-athena";
import * as s3 from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";

interface AthenaStackProps extends cdk.StackProps {
  projectName: string;
  environment: string;
  resultsBucket: s3.Bucket;
  databaseName: string;
}

export class AthenaStack extends cdk.Stack {
  public readonly workgroupName: string;

  constructor(scope: Construct, id: string, props: AthenaStackProps) {
    super(scope, id, props);

    const { projectName, environment, resultsBucket, databaseName } = props;
    this.workgroupName = `${projectName}-workgroup-${environment}`;

    // Athena Workgroup
    const workgroup = new athena.CfnWorkGroup(this, "AthenaWorkgroup", {
      name: this.workgroupName,
      description: "E-Commerce Analytics Workgroup",
      state: "ENABLED",
      workGroupConfiguration: {
        resultConfiguration: {
          outputLocation: `s3://${resultsBucket.bucketName}/query-results/`,
          encryptionConfiguration: {
            encryptionOption: "SSE_S3",
          },
        },
        enforceWorkGroupConfiguration: true,
        publishCloudWatchMetricsEnabled: true,
        bytesScannedCutoffPerQuery: 1073741824, // 1 GB limit
        engineVersion: {
          selectedEngineVersion: "Athena engine version 3",
        },
      },
    });

    // Named Queries

    new athena.CfnNamedQuery(this, "RevenueByMonthQuery", {
      name: "revenue-by-month",
      database: databaseName,
      workGroup: this.workgroupName,
      description: "Monthly revenue summary",
      queryString: `
        SELECT
          date_format(date_parse(order_date, '%Y-%m-%d %H:%i:%s'), '%Y-%m') AS month,
          COUNT(DISTINCT order_id) AS total_orders,
          COUNT(DISTINCT user_id) AS unique_customers,
          ROUND(SUM(total_amount), 2) AS total_revenue,
          ROUND(AVG(total_amount), 2) AS avg_order_value
        FROM processed_enriched_orders
        WHERE order_status NOT IN ('cancelled', 'returned')
        GROUP BY date_format(date_parse(order_date, '%Y-%m-%d %H:%i:%s'), '%Y-%m')
        ORDER BY month
      `,
    });

    new athena.CfnNamedQuery(this, "TopProductsQuery", {
      name: "top-products",
      database: databaseName,
      workGroup: this.workgroupName,
      description: "Top products by revenue",
      queryString: `
        SELECT
          product_name,
          category,
          brand,
          COUNT(*) AS times_ordered,
          SUM(quantity) AS total_units,
          ROUND(SUM(total_amount), 2) AS total_revenue
        FROM processed_enriched_orders
        WHERE order_status NOT IN ('cancelled', 'returned')
        GROUP BY product_name, category, brand
        ORDER BY total_revenue DESC
        LIMIT 20
      `,
    });

    new athena.CfnNamedQuery(this, "CustomerSegmentationQuery", {
      name: "customer-segmentation",
      database: databaseName,
      workGroup: this.workgroupName,
      description: "Customer segmentation by tier",
      queryString: `
        SELECT
          tier,
          COUNT(DISTINCT user_id) AS customer_count,
          ROUND(SUM(total_amount), 2) AS total_spent,
          ROUND(AVG(total_amount), 2) AS avg_order_value,
          COUNT(*) AS total_orders
        FROM processed_enriched_orders
        WHERE order_status NOT IN ('cancelled', 'returned')
        GROUP BY tier
        ORDER BY total_spent DESC
      `,
    });

    new athena.CfnNamedQuery(this, "GeoDistributionQuery", {
      name: "geo-distribution",
      database: databaseName,
      workGroup: this.workgroupName,
      description: "Geographic order distribution",
      queryString: `
        SELECT
          shipping_state,
          COUNT(*) AS order_count,
          ROUND(SUM(total_amount), 2) AS total_revenue,
          COUNT(DISTINCT user_id) AS unique_customers
        FROM processed_enriched_orders
        WHERE order_status NOT IN ('cancelled', 'returned')
        GROUP BY shipping_state
        ORDER BY total_revenue DESC
      `,
    });

    // Outputs
    new cdk.CfnOutput(this, "WorkgroupName", {
      value: this.workgroupName,
      exportName: `${projectName}-athena-workgroup-${environment}`,
    });
  }
}
