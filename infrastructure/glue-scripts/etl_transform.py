"""
AWS Glue ETL Job: E-Commerce Data Transformation
Reads raw CSV data, cleans/enriches it, and writes Parquet output.
"""

import sys
from awsglue.transforms import *
from awsglue.utils import getResolvedOptions
from pyspark.context import SparkContext
from awsglue.context import GlueContext
from awsglue.job import Job
from awsglue.dynamicframe import DynamicFrame
from pyspark.sql import functions as F
from pyspark.sql.types import (
    StructType, StructField, StringType, IntegerType,
    DoubleType, TimestampType
)

# Initialize
args = getResolvedOptions(sys.argv, [
    "JOB_NAME",
    "DATABASE_NAME",
    "RAW_BUCKET",
    "PROCESSED_BUCKET",
])

sc = SparkContext()
glueContext = GlueContext(sc)
spark = glueContext.spark_session
job = Job(glueContext)
job.init(args["JOB_NAME"], args)

DATABASE_NAME = args["DATABASE_NAME"]
RAW_BUCKET = args["RAW_BUCKET"]
PROCESSED_BUCKET = args["PROCESSED_BUCKET"]


def read_raw_data(table_name):
    """Read from Glue catalog or fall back to S3."""
    try:
        dynamic_frame = glueContext.create_dynamic_frame.from_catalog(
            database=DATABASE_NAME,
            table_name=f"raw_{table_name}",
            transformation_ctx=f"raw_{table_name}",
        )
        return dynamic_frame.toDF()
    except Exception as e:
        print(f"Catalog read failed for {table_name}, reading from S3: {e}")
        return spark.read.option("header", "true").option("inferSchema", "true").csv(
            f"s3://{RAW_BUCKET}/{table_name}/"
        )


# ============================================================
# 1. READ RAW DATA
# ============================================================
print("📦 Reading raw data...")

orders_df = read_raw_data("orders")
users_df = read_raw_data("users")
products_df = read_raw_data("products")

print(f"   Orders: {orders_df.count()} rows")
print(f"   Users: {users_df.count()} rows")
print(f"   Products: {products_df.count()} rows")


# ============================================================
# 2. CLEAN DATA
# ============================================================
print("🧹 Cleaning data...")

# Cast types for orders
orders_df = orders_df \
    .withColumn("quantity", F.col("quantity").cast(IntegerType())) \
    .withColumn("unit_price", F.col("unit_price").cast(DoubleType())) \
    .withColumn("total_amount", F.col("total_amount").cast(DoubleType())) \
    .withColumn("discount_pct", F.col("discount_pct").cast(DoubleType())) \
    .withColumn("order_date", F.to_timestamp("order_date", "yyyy-MM-dd HH:mm:ss"))

# Cast types for users
users_df = users_df \
    .withColumn("age", F.col("age").cast(IntegerType())) \
    .withColumn("signup_date", F.to_date("signup_date", "yyyy-MM-dd"))

# Cast types for products
products_df = products_df \
    .withColumn("cost_price", F.col("cost_price").cast(DoubleType())) \
    .withColumn("retail_price", F.col("retail_price").cast(DoubleType()))

# Remove duplicates
orders_df = orders_df.dropDuplicates(["order_id"])
users_df = users_df.dropDuplicates(["user_id"])
products_df = products_df.dropDuplicates(["product_id"])

# Drop rows with null keys
orders_df = orders_df.filter(
    F.col("order_id").isNotNull() &
    F.col("user_id").isNotNull() &
    F.col("product_id").isNotNull()
)


# ============================================================
# 3. ENRICH: Join Orders + Users + Products
# ============================================================
print("🔗 Enriching data (joining tables)...")

enriched_df = orders_df \
    .join(
        users_df.select(
            "user_id", "name", "email", "signup_date", "age",
            "gender", "tier",
            F.col("city").alias("user_city"),
            F.col("state").alias("user_state"),
        ),
        on="user_id",
        how="left",
    ) \
    .join(
        products_df.select(
            "product_id", "product_name", "category", "sub_category",
            "brand", "cost_price", "retail_price",
        ),
        on="product_id",
        how="left",
    )

# Add computed columns
enriched_df = enriched_df \
    .withColumn("profit", F.round(
        F.col("total_amount") - (F.col("cost_price") * F.col("quantity")), 2
    )) \
    .withColumn("profit_margin", F.round(
        (F.col("total_amount") - (F.col("cost_price") * F.col("quantity"))) /
        F.col("total_amount") * 100, 2
    )) \
    .withColumn("order_year", F.year("order_date")) \
    .withColumn("order_month", F.month("order_date")) \
    .withColumn("order_day_of_week", F.dayofweek("order_date")) \
    .withColumn("order_hour", F.hour("order_date"))

print(f"   Enriched rows: {enriched_df.count()}")


# ============================================================
# 4. AGGREGATE: Daily & Monthly Summaries
# ============================================================
print("📊 Creating aggregations...")

# Daily revenue summary
daily_summary = enriched_df \
    .filter(~F.col("order_status").isin("cancelled", "returned")) \
    .groupBy(
        F.date_format("order_date", "yyyy-MM-dd").alias("date"),
        F.col("order_year"),
        F.col("order_month"),
    ) \
    .agg(
        F.count("order_id").alias("total_orders"),
        F.countDistinct("user_id").alias("unique_customers"),
        F.round(F.sum("total_amount"), 2).alias("total_revenue"),
        F.round(F.avg("total_amount"), 2).alias("avg_order_value"),
        F.round(F.sum("profit"), 2).alias("total_profit"),
        F.sum("quantity").alias("total_units_sold"),
    )

# Monthly category summary
category_monthly = enriched_df \
    .filter(~F.col("order_status").isin("cancelled", "returned")) \
    .groupBy(
        F.date_format("order_date", "yyyy-MM").alias("month"),
        "category",
    ) \
    .agg(
        F.count("order_id").alias("total_orders"),
        F.round(F.sum("total_amount"), 2).alias("total_revenue"),
        F.round(F.avg("total_amount"), 2).alias("avg_order_value"),
    )


# ============================================================
# 5. WRITE PARQUET TO S3
# ============================================================
print("💾 Writing Parquet files...")

# Enriched orders (partitioned by year/month)
enriched_df.write \
    .mode("overwrite") \
    .partitionBy("order_year", "order_month") \
    .parquet(f"s3://{PROCESSED_BUCKET}/enriched/orders/")

print("   ✅ Enriched orders written")

# Daily summary
daily_summary.write \
    .mode("overwrite") \
    .partitionBy("order_year", "order_month") \
    .parquet(f"s3://{PROCESSED_BUCKET}/aggregated/daily_summary/")

print("   ✅ Daily summary written")

# Category monthly summary
category_monthly.write \
    .mode("overwrite") \
    .parquet(f"s3://{PROCESSED_BUCKET}/aggregated/category_monthly/")

print("   ✅ Category monthly summary written")

# Write clean dimension tables
users_df.write \
    .mode("overwrite") \
    .parquet(f"s3://{PROCESSED_BUCKET}/dimensions/users/")

products_df.write \
    .mode("overwrite") \
    .parquet(f"s3://{PROCESSED_BUCKET}/dimensions/products/")

print("   ✅ Dimension tables written")

# ============================================================
# DONE
# ============================================================
print("🎉 ETL job completed successfully!")
job.commit()
