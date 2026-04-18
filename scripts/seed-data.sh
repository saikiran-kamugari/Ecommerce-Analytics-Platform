#!/bin/bash
set -euo pipefail

echo "🌱 Running Glue Crawlers & ETL Job"
echo "===================================="

ENVIRONMENT="${1:-dev}"
PROJECT_NAME="ecommerce-analytics"

echo "Environment: $ENVIRONMENT"
echo ""

# Run crawlers
CRAWLERS=(
  "$PROJECT_NAME-orders-crawler-$ENVIRONMENT"
  "$PROJECT_NAME-users-crawler-$ENVIRONMENT"
  "$PROJECT_NAME-products-crawler-$ENVIRONMENT"
)

for CRAWLER in "${CRAWLERS[@]}"; do
  echo "🔍 Starting crawler: $CRAWLER"
  aws glue start-crawler --name "$CRAWLER" 2>/dev/null || echo "   (already running or not found)"
done

# Wait for crawlers to complete
echo ""
echo "⏳ Waiting for crawlers to complete..."
for CRAWLER in "${CRAWLERS[@]}"; do
  while true; do
    STATE=$(aws glue get-crawler --name "$CRAWLER" --query 'Crawler.State' --output text 2>/dev/null || echo "UNKNOWN")
    if [ "$STATE" = "READY" ]; then
      echo "   ✅ $CRAWLER completed"
      break
    fi
    sleep 10
  done
done

# Run ETL job
ETL_JOB="$PROJECT_NAME-etl-job-$ENVIRONMENT"
echo ""
echo "🔄 Starting ETL job: $ETL_JOB"
JOB_RUN_ID=$(aws glue start-job-run --job-name "$ETL_JOB" --query 'JobRunId' --output text 2>/dev/null || echo "")

if [ -n "$JOB_RUN_ID" ]; then
  echo "   Job Run ID: $JOB_RUN_ID"
  echo "⏳ Waiting for ETL job to complete..."

  while true; do
    STATE=$(aws glue get-job-run --job-name "$ETL_JOB" --run-id "$JOB_RUN_ID" --query 'JobRun.JobRunState' --output text 2>/dev/null || echo "UNKNOWN")
    echo "   Status: $STATE"

    if [ "$STATE" = "SUCCEEDED" ]; then
      echo "   ✅ ETL job completed successfully!"
      break
    elif [ "$STATE" = "FAILED" ] || [ "$STATE" = "STOPPED" ]; then
      echo "   ❌ ETL job $STATE"
      exit 1
    fi
    sleep 15
  done
else
  echo "   ⚠️  Could not start ETL job"
fi

# Run processed data crawler
PROCESSED_CRAWLER="$PROJECT_NAME-processed-crawler-$ENVIRONMENT"
echo ""
echo "🔍 Starting processed data crawler: $PROCESSED_CRAWLER"
aws glue start-crawler --name "$PROCESSED_CRAWLER" 2>/dev/null || echo "   (already running or not found)"

echo ""
echo "===================================="
echo "✅ Data pipeline complete!"
echo "   Your dashboard should now show data."
echo "===================================="
