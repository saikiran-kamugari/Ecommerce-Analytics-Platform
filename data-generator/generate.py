"""
E-Commerce Sample Data Generator
Generates realistic orders, users, and products CSV datasets.
"""

import csv
import random
import uuid
import argparse
import os
from datetime import datetime, timedelta
from pathlib import Path

# --- Configuration ---
CATEGORIES = {
    "Electronics": ["Smartphones", "Laptops", "Tablets", "Headphones", "Cameras"],
    "Clothing": ["T-Shirts", "Jeans", "Dresses", "Jackets", "Shoes"],
    "Home & Kitchen": ["Cookware", "Furniture", "Bedding", "Lighting", "Decor"],
    "Books": ["Fiction", "Non-Fiction", "Science", "History", "Self-Help"],
    "Sports": ["Fitness", "Outdoor", "Team Sports", "Water Sports", "Cycling"],
    "Beauty": ["Skincare", "Makeup", "Haircare", "Fragrance", "Tools"],
    "Toys": ["Action Figures", "Board Games", "Puzzles", "Dolls", "Educational"],
}

BRANDS = [
    "TechNova", "UrbanEdge", "HomeHaven", "PageTurner", "ActivePeak",
    "GlowLab", "FunZone", "ElectroPrime", "StyleCraft", "NestWell",
    "ReadMore", "FitForce", "BeautyBliss", "PlaySmart", "VoltGear",
    "ThreadLine", "CozyCasa", "BookBound", "SportX", "LuxeSkin",
]

STATES = [
    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
    "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
    "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
    "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
    "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
]

CITIES = {
    "CA": ["Los Angeles", "San Francisco", "San Diego", "Sacramento"],
    "NY": ["New York", "Buffalo", "Rochester", "Albany"],
    "TX": ["Houston", "Dallas", "Austin", "San Antonio"],
    "FL": ["Miami", "Orlando", "Tampa", "Jacksonville"],
    "IL": ["Chicago", "Springfield", "Naperville", "Peoria"],
    "WA": ["Seattle", "Tacoma", "Spokane", "Bellevue"],
    "GA": ["Atlanta", "Savannah", "Augusta", "Columbus"],
    "PA": ["Philadelphia", "Pittsburgh", "Allentown", "Erie"],
    "OH": ["Columbus", "Cleveland", "Cincinnati", "Toledo"],
    "MA": ["Boston", "Worcester", "Springfield", "Cambridge"],
}

FIRST_NAMES = [
    "James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael",
    "Linda", "David", "Elizabeth", "William", "Barbara", "Richard", "Susan",
    "Joseph", "Jessica", "Thomas", "Sarah", "Christopher", "Karen",
    "Daniel", "Lisa", "Matthew", "Nancy", "Anthony", "Betty", "Mark",
    "Sandra", "Steven", "Ashley", "Andrew", "Emily", "Joshua", "Donna",
    "Kenneth", "Michelle", "Kevin", "Carol", "Brian", "Amanda",
]

LAST_NAMES = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller",
    "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez",
    "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
    "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark",
    "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen", "King",
]

PAYMENT_METHODS = ["credit_card", "debit_card", "paypal", "bank_transfer", "crypto"]
ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled", "returned"]
GENDERS = ["Male", "Female", "Non-Binary", "Prefer not to say"]
TIERS = ["bronze", "silver", "gold", "platinum"]


def generate_products(count: int) -> list[dict]:
    """Generate product records."""
    products = []
    for i in range(count):
        category = random.choice(list(CATEGORIES.keys()))
        sub_category = random.choice(CATEGORIES[category])
        cost_price = round(random.uniform(5.0, 500.0), 2)
        margin = random.uniform(1.2, 3.5)
        retail_price = round(cost_price * margin, 2)

        products.append({
            "product_id": f"PROD-{i+1:05d}",
            "product_name": f"{random.choice(BRANDS)} {sub_category} {random.choice(['Pro', 'Elite', 'Basic', 'Plus', 'Max', 'Lite', 'Ultra'])} {random.randint(100, 999)}",
            "category": category,
            "sub_category": sub_category,
            "brand": random.choice(BRANDS),
            "cost_price": cost_price,
            "retail_price": retail_price,
        })
    return products


def generate_users(count: int) -> list[dict]:
    """Generate user records."""
    users = []
    base_date = datetime(2020, 1, 1)

    for i in range(count):
        state = random.choice(STATES)
        city_list = CITIES.get(state, ["Springfield", "Madison", "Franklin", "Clinton"])
        signup_date = base_date + timedelta(days=random.randint(0, 1500))

        users.append({
            "user_id": f"USR-{i+1:06d}",
            "name": f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}",
            "email": f"user{i+1}@{'gmail.com' if random.random() > 0.3 else 'outlook.com'}",
            "signup_date": signup_date.strftime("%Y-%m-%d"),
            "age": random.randint(18, 75),
            "gender": random.choice(GENDERS),
            "city": random.choice(city_list),
            "state": state,
            "tier": random.choices(TIERS, weights=[40, 30, 20, 10])[0],
        })
    return users


def generate_orders(count: int, users: list[dict], products: list[dict]) -> list[dict]:
    """Generate order records."""
    orders = []
    start_date = datetime(2023, 1, 1)
    end_date = datetime(2024, 12, 31)
    total_days = (end_date - start_date).days

    for i in range(count):
        user = random.choice(users)
        product = random.choice(products)
        quantity = random.choices(
            [1, 2, 3, 4, 5],
            weights=[50, 25, 15, 7, 3]
        )[0]
        unit_price = product["retail_price"]
        discount = random.choices(
            [0, 0.05, 0.10, 0.15, 0.20, 0.25],
            weights=[40, 20, 15, 12, 8, 5]
        )[0]
        total_amount = round(quantity * unit_price * (1 - discount), 2)
        order_date = start_date + timedelta(
            days=random.randint(0, total_days),
            hours=random.randint(0, 23),
            minutes=random.randint(0, 59),
        )

        state = random.choice(STATES)
        city_list = CITIES.get(state, ["Springfield", "Madison", "Franklin"])

        orders.append({
            "order_id": f"ORD-{i+1:07d}",
            "user_id": user["user_id"],
            "product_id": product["product_id"],
            "quantity": quantity,
            "unit_price": unit_price,
            "discount_pct": discount,
            "total_amount": total_amount,
            "order_status": random.choices(
                ORDER_STATUSES,
                weights=[10, 10, 15, 45, 12, 8]
            )[0],
            "order_date": order_date.strftime("%Y-%m-%d %H:%M:%S"),
            "shipping_city": random.choice(city_list),
            "shipping_state": state,
            "payment_method": random.choice(PAYMENT_METHODS),
        })
    return orders


def write_csv(data: list[dict], filepath: str):
    """Write records to CSV file."""
    if not data:
        return
    Path(filepath).parent.mkdir(parents=True, exist_ok=True)
    with open(filepath, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=data[0].keys())
        writer.writeheader()
        writer.writerows(data)
    print(f"  ✅ Written {len(data):,} records to {filepath}")


def main():
    parser = argparse.ArgumentParser(description="Generate e-commerce sample data")
    parser.add_argument("--orders", type=int, default=50000, help="Number of orders")
    parser.add_argument("--users", type=int, default=5000, help="Number of users")
    parser.add_argument("--products", type=int, default=500, help="Number of products")
    parser.add_argument("--output-dir", type=str, default="output", help="Output directory")
    args = parser.parse_args()

    output_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), args.output_dir)

    print("🛒 E-Commerce Data Generator")
    print(f"   Orders: {args.orders:,} | Users: {args.users:,} | Products: {args.products:,}")
    print()

    print("📦 Generating products...")
    products = generate_products(args.products)
    write_csv(products, os.path.join(output_dir, "products.csv"))

    print("👥 Generating users...")
    users = generate_users(args.users)
    write_csv(users, os.path.join(output_dir, "users.csv"))

    print("🧾 Generating orders...")
    orders = generate_orders(args.orders, users, products)
    write_csv(orders, os.path.join(output_dir, "orders.csv"))

    print()
    print(f"✨ Done! Files saved to: {output_dir}/")


if __name__ == "__main__":
    main()
