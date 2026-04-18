#!/bin/bash
set -euo pipefail

echo "🚀 Deploying E-Commerce Analytics Platform"
echo "============================================"

ENVIRONMENT="${1:-dev}"
echo "Environment: $ENVIRONMENT"
echo ""

# Step 1: Deploy CDK Infrastructure
echo "📦 Step 1: Deploying infrastructure..."
cd infrastructure
npm install
npx cdk deploy --all --require-approval broadening -c environment="$ENVIRONMENT"
cd ..

# Step 2: Get stack outputs
echo ""
echo "📋 Step 2: Retrieving stack outputs..."
PROJECT_NAME="ecommerce-analytics"

API_ENDPOINT=$(aws cloudformation describe-stacks \
  --stack-name "$PROJECT_NAME-api-$ENVIRONMENT" \
  --query 'Stacks[0].Outputs[?OutputKey==`ApiEndpoint`].OutputValue' \
  --output text 2>/dev/null || echo "")

USER_POOL_ID=$(aws cloudformation describe-stacks \
  --stack-name "$PROJECT_NAME-auth-$ENVIRONMENT" \
  --query 'Stacks[0].Outputs[?OutputKey==`UserPoolId`].OutputValue' \
  --output text 2>/dev/null || echo "")

CLIENT_ID=$(aws cloudformation describe-stacks \
  --stack-name "$PROJECT_NAME-auth-$ENVIRONMENT" \
  --query 'Stacks[0].Outputs[?OutputKey==`UserPoolClientId`].OutputValue' \
  --output text 2>/dev/null || echo "")

WEBSITE_BUCKET=$(aws cloudformation describe-stacks \
  --stack-name "$PROJECT_NAME-frontend-$ENVIRONMENT" \
  --query 'Stacks[0].Outputs[?OutputKey==`WebsiteBucketName`].OutputValue' \
  --output text 2>/dev/null || echo "")

DISTRIBUTION_ID=$(aws cloudformation describe-stacks \
  --stack-name "$PROJECT_NAME-frontend-$ENVIRONMENT" \
  --query 'Stacks[0].Outputs[?OutputKey==`DistributionId`].OutputValue' \
  --output text 2>/dev/null || echo "")

CF_DOMAIN=$(aws cloudformation describe-stacks \
  --stack-name "$PROJECT_NAME-frontend-$ENVIRONMENT" \
  --query 'Stacks[0].Outputs[?OutputKey==`DistributionDomainName`].OutputValue' \
  --output text 2>/dev/null || echo "")

REGION=$(aws configure get region || echo "us-east-1")

echo "  API Endpoint:  $API_ENDPOINT"
echo "  User Pool ID:  $USER_POOL_ID"
echo "  Client ID:     $CLIENT_ID"
echo "  Website Bucket: $WEBSITE_BUCKET"
echo "  CF Domain:     $CF_DOMAIN"

# Step 3: Build frontend
echo ""
echo "🔨 Step 3: Building frontend..."
cd frontend

cat > .env.production <<EOF
VITE_API_ENDPOINT=$API_ENDPOINT
VITE_COGNITO_USER_POOL_ID=$USER_POOL_ID
VITE_COGNITO_CLIENT_ID=$CLIENT_ID
VITE_REGION=$REGION
EOF

npm install
npm run build
cd ..

# Step 4: Deploy frontend to S3
echo ""
echo "☁️  Step 4: Deploying frontend to S3..."
aws s3 sync frontend/dist/ "s3://$WEBSITE_BUCKET/" --delete

# Step 5: Invalidate CloudFront
echo ""
echo "🔄 Step 5: Invalidating CloudFront cache..."
aws cloudfront create-invalidation \
  --distribution-id "$DISTRIBUTION_ID" \
  --paths "/*" \
  --query 'Invalidation.Id' \
  --output text

echo ""
echo "============================================"
echo "✅ Deployment complete!"
echo ""
echo "🌐 Dashboard URL: https://$CF_DOMAIN"
echo ""
echo "Next steps:"
echo "  1. Upload data:  ./scripts/upload-data.sh"
echo "  2. Run crawlers:  ./scripts/seed-data.sh"
echo "  3. Create a user account at https://$CF_DOMAIN/signup"
echo "============================================"
