# Database Setup Guide

This project supports both **Supabase (PostgreSQL)** and **Local XAMPP (MySQL)**.

## Prerequisites for Local Mode
1.  **Install XAMPP**: Ensure you have XAMPP installed and the MySQL module is running (Start Apache and MySQL).
2.  **Create Database**: Open phpMyAdmin (usually `http://localhost/phpmyadmin`), go to "Databases", and create a new database named `stock_management` (or whatever name you prefer).

## Environment Variables (.env)
You need to update your `.env` file to support switching. Open `.env` and add the MySQL connection string. You can toggle between them by commenting/uncommenting.

```env
# --- SUPABASE (PostgreSQL) ---
# DATABASE_URL="postgresql://postgres:[PASSWORD]@db.supabase.co:5432/postgres" // Example
# DIRECT_URL="postgresql://..."

# --- LOCAL XAMPP (MySQL) ---
# Default XAMPP user is 'root' with no password at port 3306
DATABASE_URL="mysql://root:@localhost:3306/stock_management"
```

## Switching Database Providers

Since Prisma generates a client specific to the database provider, you must run a switch command whenever you change the `DATABASE_URL`.

### 1. Switch to Local (MySQL)
Use this when you have no internet or want to work locally.

1.  Update `.env`: Comment out the Postgres `DATABASE_URL` and uncomment the MySQL one.
2.  Run the switch script:
    ```bash
    npm run db:switch:mysql
    ```
3.  **Sync Schema**: Since existing Postgres migrations usually won't work on MySQL, use `db push` to create tables in your local database:
    ```bash
    npx prisma db push
    ```
4.  **Seed Data (IMPORTANT)**: Run the seed command to create the default admin user so you can log in.
    ```bash
    npm run seed
    ```
    *   **Default Login**:
        *   Email: `admin@example.com`
        *   Password: `admin123`

### 2. Switch to Supabase (PostgreSQL)
Use this for the production/online database.

1.  Update `.env`: Comment out the MySQL `DATABASE_URL` and uncomment the Postgres one.
2.  Run the switch script:
    ```bash
    npm run db:switch:postgres
    ```
    *This restores the original schema configuration.*

## Troubleshooting
- **Error: "P1003: Database does not exist"**: Make sure you created the database in phpMyAdmin.
- **Error: "P1014: The underlying model X does not exist"**: You forgot to run `npx prisma generate` (the switch script does this automatically, but you can run it manually if needed).
