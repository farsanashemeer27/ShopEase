# ShopEase – E-Commerce Online Store

ShopEase is a full-stack e-commerce web application developed as the final project for the Techmagi Full Stack Course.

The application allows customers to browse products, manage shopping carts, place orders, and track their purchases. Administrators can manage products, view registered users, update order statuses, and access transaction reports.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- ASP.NET Core Web API
- C#
- Entity Framework Core

### Database
- Microsoft SQL Server

## Key Features

- User registration and login
- Product listing and product details
- Shopping cart and quantity management
- Checkout and order placement
- Customer order history and tracking
- Admin product management (Add, Edit, Delete)
- Registered user viewing
- Order status management
- Transaction reporting
- Demonstration payment workflow

## Project Structure

```text
ShopEase/
├── frontend/
├── backend/
├── database/
│   └── ShopEaseDB_Setup.sql
└── README.md
```

## Database Setup

1. Open Microsoft SQL Server Management Studio.
2. Create or select the ShopEaseDB database.
3. Execute the provided database setup script, if it is configured for your database setup.
4. Configure the backend connection string using your own SQL Server credentials.

## Running the Application

### Frontend

Navigate to the frontend folder and install dependencies:

```bash
npm install
npm run dev
```

### Backend

Navigate to the backend API project folder:

```bash
dotnet restore
dotnet run
```

Configure the database connection before running the backend.

## Project Purpose

This project demonstrates full-stack web development by integrating a React frontend, ASP.NET Core Web API backend, and SQL Server database.

