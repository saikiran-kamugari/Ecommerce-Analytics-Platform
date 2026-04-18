/**
 * Mock data for local development without AWS backend.
 * Used when VITE_API_ENDPOINT is not set.
 */

const months = [
  '2023-01', '2023-02', '2023-03', '2023-04', '2023-05', '2023-06',
  '2023-07', '2023-08', '2023-09', '2023-10', '2023-11', '2023-12',
  '2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06',
  '2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12',
];

function rand(min, max) {
  return Math.round(min + Math.random() * (max - min));
}

export const mockOverview = {
  data: [
    {
      total_orders: 42350,
      total_customers: 4820,
      total_revenue: 3487250.75,
      avg_order_value: 82.35,
      total_profit: 1245830.20,
      total_units_sold: 68420,
    },
  ],
};

export const mockRevenue = {
  data: months.map((m) => ({
    period: m,
    orders: rand(1200, 2400),
    customers: rand(800, 1600),
    revenue: rand(100000, 220000),
    avg_order_value: rand(65, 95),
    profit: rand(35000, 80000),
  })),
};

export const mockProducts = {
  data: [
    { product_name: 'TechNova Smartphones Pro 847', category: 'Electronics', sub_category: 'Smartphones', brand: 'TechNova', times_ordered: 1240, total_units: 1580, total_revenue: 485230.50, total_profit: 178420.30, avg_order_value: 391.31 },
    { product_name: 'ElectroPrime Laptops Elite 234', category: 'Electronics', sub_category: 'Laptops', brand: 'ElectroPrime', times_ordered: 890, total_units: 920, total_revenue: 412850.00, total_profit: 156890.00, avg_order_value: 463.87 },
    { product_name: 'VoltGear Headphones Max 561', category: 'Electronics', sub_category: 'Headphones', brand: 'VoltGear', times_ordered: 2100, total_units: 2890, total_revenue: 289450.75, total_profit: 112340.25, avg_order_value: 137.83 },
    { product_name: 'StyleCraft Jackets Ultra 782', category: 'Clothing', sub_category: 'Jackets', brand: 'StyleCraft', times_ordered: 1560, total_units: 1780, total_revenue: 267340.00, total_profit: 98760.00, avg_order_value: 171.37 },
    { product_name: 'HomeHaven Furniture Plus 193', category: 'Home & Kitchen', sub_category: 'Furniture', brand: 'HomeHaven', times_ordered: 680, total_units: 720, total_revenue: 245120.50, total_profit: 89450.20, avg_order_value: 360.47 },
    { product_name: 'ActivePeak Fitness Elite 445', category: 'Sports', sub_category: 'Fitness', brand: 'ActivePeak', times_ordered: 1890, total_units: 2340, total_revenue: 234560.00, total_profit: 87650.00, avg_order_value: 124.11 },
    { product_name: 'GlowLab Skincare Basic 678', category: 'Beauty', sub_category: 'Skincare', brand: 'GlowLab', times_ordered: 3200, total_units: 4100, total_revenue: 198340.25, total_profit: 72340.15, avg_order_value: 61.98 },
    { product_name: 'UrbanEdge Shoes Lite 912', category: 'Clothing', sub_category: 'Shoes', brand: 'UrbanEdge', times_ordered: 1430, total_units: 1650, total_revenue: 189230.00, total_profit: 68900.00, avg_order_value: 132.33 },
    { product_name: 'PageTurner Fiction Plus 334', category: 'Books', sub_category: 'Fiction', brand: 'PageTurner', times_ordered: 4500, total_units: 5200, total_revenue: 156780.50, total_profit: 78390.25, avg_order_value: 34.84 },
    { product_name: 'FunZone Board Games Max 556', category: 'Toys', sub_category: 'Board Games', brand: 'FunZone', times_ordered: 2800, total_units: 3400, total_revenue: 142560.00, total_profit: 56780.00, avg_order_value: 50.91 },
  ],
};

export const mockCustomers = {
  data: [
    { tier: 'platinum', customer_count: 482, total_orders: 6250, total_revenue: 892340.50, avg_order_value: 142.77, total_profit: 334628.00 },
    { tier: 'gold', customer_count: 964, total_orders: 10200, total_revenue: 1045230.00, avg_order_value: 102.47, total_profit: 391961.00 },
    { tier: 'silver', customer_count: 1446, total_orders: 13500, total_revenue: 945670.25, avg_order_value: 70.05, total_profit: 354626.00 },
    { tier: 'bronze', customer_count: 1928, total_orders: 12400, total_revenue: 604010.00, avg_order_value: 48.71, total_profit: 164615.00 },
  ],
};

export const mockGeo = {
  data: [
    { state: 'CA', order_count: 5420, unique_customers: 890, total_revenue: 456230.50, avg_order_value: 84.18 },
    { state: 'TX', order_count: 4380, unique_customers: 720, total_revenue: 378450.00, avg_order_value: 86.40 },
    { state: 'NY', order_count: 4120, unique_customers: 680, total_revenue: 365890.25, avg_order_value: 88.81 },
    { state: 'FL', order_count: 3890, unique_customers: 640, total_revenue: 312560.00, avg_order_value: 80.35 },
    { state: 'IL', order_count: 2450, unique_customers: 410, total_revenue: 198340.50, avg_order_value: 80.96 },
    { state: 'PA', order_count: 2180, unique_customers: 360, total_revenue: 178920.00, avg_order_value: 82.07 },
    { state: 'OH', order_count: 1950, unique_customers: 320, total_revenue: 156780.25, avg_order_value: 80.40 },
    { state: 'GA', order_count: 1820, unique_customers: 300, total_revenue: 148560.00, avg_order_value: 81.63 },
    { state: 'WA', order_count: 1680, unique_customers: 280, total_revenue: 142340.50, avg_order_value: 84.73 },
    { state: 'MA', order_count: 1540, unique_customers: 250, total_revenue: 134890.00, avg_order_value: 87.59 },
  ],
};

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function getMockData(endpoint) {
  await delay(300 + Math.random() * 400); // Simulate latency
  switch (endpoint) {
    case 'overview': return mockOverview;
    case 'revenue': return mockRevenue;
    case 'products': return mockProducts;
    case 'customers': return mockCustomers;
    case 'geo': return mockGeo;
    default: return { data: [] };
  }
}
