#!/bin/bash
set -euo pipefail

echo "📤 Uploading sample data to S3"
echo "==============================="

ENVIRONMENT="${1:-dev}"
PROJECT_NAME="ecommerce-analytics"
DATA_DIR="data-generator/output"

# Get raw bucket name
RAW_BUCKET=$(aws cloudformation describe-stacks \
  --stack-name "$PROJECT_NAME-storage-$ENVIRONMENT" \
  --query 'Stacks[0].Outputs[?OutputKey==`RawBucketName`].OutputValue' \
  --output text)

echo "Raw bucket: $RAW_BUCKET"
echo ""

# Check data exists
if [ ! -d "$DATA_DIR" ] || [ ! -f "$DATA_DIR/orders.csv" ]; then
  echo "⚠️  No data found. Generating sample data first..."
  cd data-generator
  python generate.py
  cd ..
fi

# Upload each file to its own prefix
echo "Uploading orders.csv..."
aws s3 cp "$DATA_DIR/orders.csv" "s3://$RAW_BUCKET/orders/orders.csv"

echo "Uploading users.csv..."
aws s3 cp "$DATA_DIR/users.csv" "s3://$RAW_BUCKET/users/users.csv"

echo "Uploading products.csv..."
aws s3 cp "$DATA_DIR/products.csv" "s3://$RAW_BUCKET/products/products.csv"

echo ""
echo "✅ Data uploaded successfully!"
echo ""
echo "Next: Run crawlers with ./scripts/seed-data.sh"
