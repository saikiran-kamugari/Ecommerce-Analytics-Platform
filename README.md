# 🛒 AWS Serverless E-Commerce Analytics Platform

A production-ready, fully serverless analytics platform built on AWS, featuring real-time dashboards, ETL pipelines, and secure APIs — all deployed with Infrastructure as Code (CDK).

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Data Pipeline](#data-pipeline)
- [API Reference](#api-reference)
- [Frontend Dashboard](#frontend-dashboard)
- [Authentication](#authentication)
- [Configuration](#configuration)
- [Cleanup](#cleanup)
- [License](#license)

---

## Overview

This platform ingests raw e-commerce data (orders, users, products), transforms it through AWS Glue ETL pipelines into optimized Parquet format, and serves analytics through a React dashboard powered by Athena queries and Lambda APIs.

### Key Features

- **Automated ETL Pipeline**: Raw CSV → Glue Crawlers → Glue ETL → Parquet in S3
- **Serverless Query Engine**: Athena queries over partitioned Parquet data
- **REST API Layer**: Lambda + API Gateway serving analytics endpoints
- **Interactive Dashboard**: React app with charts, filters, and real-time data
- **Authentication**: AWS Cognito user pools with JWT-based auth
- **Infrastructure as Code**: Entire stack deployable via AWS CDK
- **Cost Optimized**: Pay-per-query model with S3 lifecycle policies

---

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌───────────────┐
│  React App  │────▶│  API Gateway │────▶│    Lambda      │
│  (S3 + CF)  │     │  + Cognito   │     │  Query API     │
└─────────────┘     └──────────────┘     └───────┬───────┘
                                                  │
                                          ┌───────▼───────┐
                                          │    Athena      │
                                          │  Query Engine  │
                                          └───────┬───────┘
                                                  │
┌─────────────┐     ┌──────────────┐     ┌───────▼───────┐
│  Raw Data   │────▶│  AWS Glue    │────▶│  Processed    │
│  S3 Bucket  │     │  ETL Jobs    │     │  S3 (Parquet) │
└─────────────┘     └──────────────┘     └───────────────┘
       ▲                    ▲
       │                    │
┌──────┴──────┐     ┌──────┴──────┐
│ Data Gen    │     │ Glue        │
│ Scripts     │     │ Crawlers    │
└─────────────┘     └─────────────┘
```

### Data Flow

1. **Ingestion**: Sample data generator creates CSV files → uploaded to S3 raw bucket
2. **Cataloging**: Glue Crawlers scan raw data and populate the Data Catalog
3. **Transformation**: Glue ETL jobs clean, enrich, and convert data to Parquet
4. **Storage**: Processed Parquet files stored in S3 with date-based partitioning
5. **Querying**: Athena queries the Glue Data Catalog over Parquet data
6. **API**: Lambda functions execute Athena queries and return JSON results
7. **Visualization**: React dashboard renders charts and tables from API responses

---

## Tech Stack

| Layer           | Technology                              |
|-----------------|----------------------------------------|
| Frontend        | React 18, Recharts, TailwindCSS        |
| Auth            | AWS Cognito, Amplify Auth              |
| API             | API Gateway (REST), Lambda (Node.js 18)|
| Query Engine    | Amazon Athena                          |
| ETL             | AWS Glue (PySpark)                     |
| Data Catalog    | AWS Glue Data Catalog                  |
| Storage         | Amazon S3 (CSV raw, Parquet processed) |
| IaC             | AWS CDK v2 (TypeScript)               |

---

## Project Structure

```
ecommerce-analytics-platform/
├── infrastructure/           # AWS CDK Infrastructure
│   ├── bin/                  # CDK app entry
│   ├── lib/                  # Stack definitions
│   ├── glue-scripts/         # Glue ETL PySpark scripts
│   ├── lambda/               # Lambda function code
│   └── test/                 # Infrastructure tests
├── frontend/                 # React Dashboard
│   └── src/
│       ├── components/       # UI Components
│       ├── hooks/            # Custom hooks
│       ├── services/         # API layer
│       ├── context/          # State management
│       └── pages/            # Page components
├── data-generator/           # Sample data scripts
├── scripts/                  # Deployment helpers
└── docs/                     # Documentation
```

---

## Prerequisites

- Node.js >= 18.x
- Python >= 3.9
- AWS CLI v2 (configured)
- AWS CDK v2 (`npm install -g aws-cdk`)
- Docker (for CDK bundling)

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/your-username/ecommerce-analytics-platform.git
cd ecommerce-analytics-platform

# 2. Generate sample data
cd data-generator && pip install -r requirements.txt && python generate.py && cd ..

# 3. Deploy infrastructure
cd infrastructure && npm install && npx cdk bootstrap && npx cdk deploy --all && cd ..

# 4. Upload data
./scripts/upload-data.sh

# 5. Run frontend
cd frontend && npm install && cp .env.example .env.local && npm run dev
```

---

## Data Pipeline

### Raw Data Schemas

**Orders**: order_id, user_id, product_id, quantity, unit_price, total_amount, order_status, order_date, shipping_city, shipping_state, payment_method

**Users**: user_id, name, email, signup_date, age, gender, city, state, tier

**Products**: product_id, product_name, category, sub_category, brand, cost_price, retail_price

### ETL Transformations

1. Data cleaning (dedup, nulls, type validation)
2. Enrichment (join orders ↔ users ↔ products)
3. Aggregation (daily/monthly revenue rollups)
4. Partitioning (year/month for query performance)
5. Format conversion (CSV → Parquet with Snappy compression)

---

## API Reference

Base URL: `https://{api-id}.execute-api.{region}.amazonaws.com/prod`

| Method | Endpoint              | Description                     |
|--------|----------------------|---------------------------------|
| GET    | /analytics/overview  | Dashboard KPI summary           |
| GET    | /analytics/revenue   | Revenue over time (filterable)  |
| GET    | /analytics/products  | Product performance metrics     |
| GET    | /analytics/customers | Customer segmentation data      |
| GET    | /analytics/geo       | Geographic order distribution   |

All endpoints require Cognito JWT in the `Authorization` header.

---

## Authentication

- AWS Cognito User Pools (email + password)
- JWT token-based API authorization
- Automatic token refresh via Amplify

---

## Configuration

Create `frontend/.env.local`:
```env
VITE_API_ENDPOINT=https://xxx.execute-api.us-east-1.amazonaws.com/prod
VITE_COGNITO_USER_POOL_ID=us-east-1_xxxxx
VITE_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxx
VITE_REGION=us-east-1
```

---

## Cleanup

```bash
cd infrastructure && npx cdk destroy --all
```

---

## License

MIT License — see [LICENSE](LICENSE) for details.
