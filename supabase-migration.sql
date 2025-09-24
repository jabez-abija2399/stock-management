-- Supabase Migration Script for Stock Management System
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enums
CREATE TYPE role_enum AS ENUM ('ADMIN', 'STAFF', 'VIEWER');
CREATE TYPE transaction_type_enum AS ENUM ('IN', 'OUT');

-- Create tables
CREATE TABLE "User" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role role_enum DEFAULT 'STAFF',
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE "Category" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL
);

CREATE TABLE "Supplier" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT
);

CREATE TABLE "Customer" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT
);

CREATE TABLE "Warehouse" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    location TEXT
);

CREATE TABLE "Product" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    price DECIMAL NOT NULL,
    quantity INTEGER NOT NULL,
    "categoryId" UUID NOT NULL REFERENCES "Category"(id),
    "supplierId" UUID NOT NULL REFERENCES "Supplier"(id),
    "expiryDate" TIMESTAMP WITH TIME ZONE,
    "batchNumber" TEXT,
    barcode TEXT,
    "warehouseId" UUID NOT NULL REFERENCES "Warehouse"(id)
);

CREATE TABLE "StockTransaction" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type transaction_type_enum NOT NULL,
    quantity INTEGER NOT NULL,
    date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "productId" UUID NOT NULL REFERENCES "Product"(id),
    "userId" UUID NOT NULL REFERENCES "User"(id),
    "supplierId" UUID REFERENCES "Supplier"(id),
    "customerId" UUID REFERENCES "Customer"(id)
);

CREATE TABLE "Setting" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key TEXT UNIQUE NOT NULL,
    value TEXT NOT NULL
);

-- Create indexes for better performance
CREATE INDEX idx_product_category ON "Product"("categoryId");
CREATE INDEX idx_product_supplier ON "Product"("supplierId");
CREATE INDEX idx_product_warehouse ON "Product"("warehouseId");
CREATE INDEX idx_stock_transaction_product ON "StockTransaction"("productId");
CREATE INDEX idx_stock_transaction_user ON "StockTransaction"("userId");
CREATE INDEX idx_stock_transaction_supplier ON "StockTransaction"("supplierId");
CREATE INDEX idx_stock_transaction_customer ON "StockTransaction"("customerId");

-- Enable Row Level Security (RLS)
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Supplier" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Customer" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Warehouse" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StockTransaction" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Setting" ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (basic policies - you can customize these)
-- Allow authenticated users to read all data
CREATE POLICY "Allow authenticated users to read all data" ON "User" FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read all data" ON "Category" FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read all data" ON "Supplier" FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read all data" ON "Customer" FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read all data" ON "Warehouse" FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read all data" ON "Product" FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read all data" ON "StockTransaction" FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read all data" ON "Setting" FOR SELECT TO authenticated USING (true);

-- Allow authenticated users to insert/update/delete (you may want to restrict this based on roles)
CREATE POLICY "Allow authenticated users to modify all data" ON "User" FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to modify all data" ON "Category" FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to modify all data" ON "Supplier" FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to modify all data" ON "Customer" FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to modify all data" ON "Warehouse" FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to modify all data" ON "Product" FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to modify all data" ON "StockTransaction" FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to modify all data" ON "Setting" FOR ALL TO authenticated USING (true);

-- Insert some sample data
INSERT INTO "Category" (name) VALUES 
    ('Electronics'),
    ('Clothing'),
    ('Books'),
    ('Food & Beverages');

INSERT INTO "Supplier" (name, email, phone) VALUES 
    ('Tech Supply Co', 'contact@techsupply.com', '+1-555-0123'),
    ('Fashion Forward', 'orders@fashionforward.com', '+1-555-0124'),
    ('Book Distributors', 'sales@bookdist.com', '+1-555-0125');

INSERT INTO "Customer" (name, email, phone) VALUES 
    ('John Doe', 'john@example.com', '+1-555-1001'),
    ('Jane Smith', 'jane@example.com', '+1-555-1002'),
    ('Bob Johnson', 'bob@example.com', '+1-555-1003');

INSERT INTO "Warehouse" (name, location) VALUES 
    ('Main Warehouse', '123 Storage St, City'),
    ('East Warehouse', '456 East Ave, City'),
    ('West Warehouse', '789 West Blvd, City');

INSERT INTO "User" (name, email, password, role) VALUES 
    ('Admin User', 'admin@stockmanagement.com', 'hashed_password_here', 'ADMIN'),
    ('Staff User', 'staff@stockmanagement.com', 'hashed_password_here', 'STAFF'),
    ('Viewer User', 'viewer@stockmanagement.com', 'hashed_password_here', 'VIEWER');

INSERT INTO "Product" (name, sku, price, quantity, "categoryId", "supplierId", "warehouseId") VALUES 
    ('Laptop Computer', 'LAPTOP-001', 999.99, 50, (SELECT id FROM "Category" WHERE name = 'Electronics'), (SELECT id FROM "Supplier" WHERE name = 'Tech Supply Co'), (SELECT id FROM "Warehouse" WHERE name = 'Main Warehouse')),
    ('T-Shirt', 'TSHIRT-001', 19.99, 200, (SELECT id FROM "Category" WHERE name = 'Clothing'), (SELECT id FROM "Supplier" WHERE name = 'Fashion Forward'), (SELECT id FROM "Warehouse" WHERE name = 'Main Warehouse')),
    ('Programming Book', 'BOOK-001', 49.99, 100, (SELECT id FROM "Category" WHERE name = 'Books'), (SELECT id FROM "Supplier" WHERE name = 'Book Distributors'), (SELECT id FROM "Warehouse" WHERE name = 'Main Warehouse'));

INSERT INTO "Setting" (key, value) VALUES 
    ('company_name', 'Stock Management System'),
    ('currency', 'USD'),
    ('low_stock_threshold', '10');
