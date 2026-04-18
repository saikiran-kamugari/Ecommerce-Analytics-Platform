const { AthenaClient, StartQueryExecutionCommand, GetQueryExecutionCommand, GetQueryResultsCommand } = require("@aws-sdk/client-athena");

const athena = new AthenaClient({});

const DATABASE_NAME = process.env.DATABASE_NAME;
const WORKGROUP = process.env.WORKGROUP;
const RESULTS_BUCKET = process.env.RESULTS_BUCKET;

// --- Athena Query Helpers ---

async function executeAthenaQuery(query) {
  const startCommand = new StartQueryExecutionCommand({
    QueryString: query,
    QueryExecutionContext: { Database: DATABASE_NAME },
    WorkGroup: WORKGROUP,
    ResultConfiguration: {
      OutputLocation: `s3://${RESULTS_BUCKET}/query-results/`,
    },
  });

  const { QueryExecutionId } = await athena.send(startCommand);
  await waitForQueryCompletion(QueryExecutionId);
  return getQueryResults(QueryExecutionId);
}

async function waitForQueryCompletion(queryExecutionId) {
  const maxAttempts = 60;
  for (let i = 0; i < maxAttempts; i++) {
    const command = new GetQueryExecutionCommand({ QueryExecutionId: queryExecutionId });
    const { QueryExecution } = await athena.send(command);
    const state = QueryExecution.Status.State;

    if (state === "SUCCEEDED") return;
    if (state === "FAILED") {
      throw new Error(`Query failed: ${QueryExecution.Status.StateChangeReason}`);
    }
    if (state === "CANCELLED") {
      throw new Error("Query was cancelled");
    }

    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Query timed out");
}

async function getQueryResults(queryExecutionId) {
  const command = new GetQueryResultsCommand({
    QueryExecutionId: queryExecutionId,
    MaxResults: 1000,
  });

  const { ResultSet } = await athena.send(command);
  const columns = ResultSet.ResultSetMetadata.ColumnInfo.map((c) => c.Name);
  const rows = ResultSet.Rows.slice(1); // Skip header row

  return rows.map((row) => {
    const obj = {};
    row.Data.forEach((cell, idx) => {
      const value = cell.VarCharValue;
      obj[columns[idx]] = isNaN(value) || value === "" ? value : parseFloat(value);
    });
    return obj;
  });
}

// --- Query Builders ---

const queries = {
  overview: (params) => `
    SELECT
      COUNT(DISTINCT order_id) AS total_orders,
      COUNT(DISTINCT user_id) AS total_customers,
      ROUND(SUM(total_amount), 2) AS total_revenue,
      ROUND(AVG(total_amount), 2) AS avg_order_value,
      ROUND(SUM(profit), 2) AS total_profit,
      SUM(quantity) AS total_units_sold
    FROM processed_enriched_orders
    WHERE order_status NOT IN ('cancelled', 'returned')
    ${params.startDate ? `AND order_date >= TIMESTAMP '${params.startDate} 00:00:00'` : ""}
    ${params.endDate ? `AND order_date <= TIMESTAMP '${params.endDate} 23:59:59'` : ""}
  `,

  revenue: (params) => {
    const groupBy = params.groupBy || "month";
    const dateFormat = {
      day: "%Y-%m-%d",
      week: "%Y-W%v",
      month: "%Y-%m",
    }[groupBy] || "%Y-%m";

    return `
      SELECT
        date_format(order_date, '${dateFormat}') AS period,
        COUNT(DISTINCT order_id) AS orders,
        COUNT(DISTINCT user_id) AS customers,
        ROUND(SUM(total_amount), 2) AS revenue,
        ROUND(AVG(total_amount), 2) AS avg_order_value,
        ROUND(SUM(profit), 2) AS profit
      FROM processed_enriched_orders
      WHERE order_status NOT IN ('cancelled', 'returned')
      ${params.startDate ? `AND order_date >= TIMESTAMP '${params.startDate} 00:00:00'` : ""}
      ${params.endDate ? `AND order_date <= TIMESTAMP '${params.endDate} 23:59:59'` : ""}
      ${params.category ? `AND category = '${params.category}'` : ""}
      GROUP BY date_format(order_date, '${dateFormat}')
      ORDER BY period
    `;
  },

  products: (params) => `
    SELECT
      product_name,
      category,
      sub_category,
      brand,
      COUNT(*) AS times_ordered,
      SUM(quantity) AS total_units,
      ROUND(SUM(total_amount), 2) AS total_revenue,
      ROUND(SUM(profit), 2) AS total_profit,
      ROUND(AVG(total_amount), 2) AS avg_order_value
    FROM processed_enriched_orders
    WHERE order_status NOT IN ('cancelled', 'returned')
    ${params.startDate ? `AND order_date >= TIMESTAMP '${params.startDate} 00:00:00'` : ""}
    ${params.endDate ? `AND order_date <= TIMESTAMP '${params.endDate} 23:59:59'` : ""}
    ${params.category ? `AND category = '${params.category}'` : ""}
    GROUP BY product_name, category, sub_category, brand
    ORDER BY total_revenue DESC
    LIMIT ${params.limit || 20}
  `,

  customers: (params) => `
    SELECT
      tier,
      COUNT(DISTINCT user_id) AS customer_count,
      COUNT(*) AS total_orders,
      ROUND(SUM(total_amount), 2) AS total_revenue,
      ROUND(AVG(total_amount), 2) AS avg_order_value,
      ROUND(SUM(profit), 2) AS total_profit
    FROM processed_enriched_orders
    WHERE order_status NOT IN ('cancelled', 'returned')
    ${params.startDate ? `AND order_date >= TIMESTAMP '${params.startDate} 00:00:00'` : ""}
    ${params.endDate ? `AND order_date <= TIMESTAMP '${params.endDate} 23:59:59'` : ""}
    GROUP BY tier
    ORDER BY total_revenue DESC
  `,

  geo: (params) => `
    SELECT
      shipping_state AS state,
      COUNT(*) AS order_count,
      COUNT(DISTINCT user_id) AS unique_customers,
      ROUND(SUM(total_amount), 2) AS total_revenue,
      ROUND(AVG(total_amount), 2) AS avg_order_value
    FROM processed_enriched_orders
    WHERE order_status NOT IN ('cancelled', 'returned')
    ${params.startDate ? `AND order_date >= TIMESTAMP '${params.startDate} 00:00:00'` : ""}
    ${params.endDate ? `AND order_date <= TIMESTAMP '${params.endDate} 23:59:59'` : ""}
    GROUP BY shipping_state
    ORDER BY total_revenue DESC
  `,
};

// --- Main Handler ---

exports.handler = async (event) => {
  console.log("Event:", JSON.stringify(event, null, 2));

  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
  };

  try {
    // Extract endpoint from path
    const pathParts = event.path.split("/").filter(Boolean);
    const endpoint = pathParts[pathParts.length - 1]; // e.g., "revenue"

    if (!queries[endpoint]) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: `Unknown endpoint: ${endpoint}` }),
      };
    }

    const params = event.queryStringParameters || {};
    const query = queries[endpoint](params);

    console.log("Executing query:", query);
    const data = await executeAthenaQuery(query);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        data,
        metadata: {
          endpoint,
          params,
          recordCount: data.length,
          timestamp: new Date().toISOString(),
        },
      }),
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Internal server error",
        message: error.message,
      }),
    };
  }
};
