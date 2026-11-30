# SmartSpend - Personal Expense Tracker

SmartSpend is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application designed to help users manage their personal finances efficiently. It combines secure JWT authentication, income and expense tracking, monthly budget monitoring, interactive category analytics, and CSV report exporting in a clean, responsive interface.

---

## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Endpoints](#api-endpoints)
- [License](#license)
- [Author](#author)

---

## Features

### Authentication & Security
- User registration and login with validation
- Password hashing using `bcryptjs`
- Stateless authentication using JSON Web Tokens (`JWT`)
- Protected frontend routes and authorized backend API endpoints
- User-isolated data access (each user only views and manages their own records)

### Expense & Income Management
- Add, edit, and delete income and expense transactions
- Track transaction title, amount, category, type (`income` / `expense`), and date
- Real-time dashboard updates after every transaction operation

### Financial Summary & Budget Management
- Automatic calculation of:
  - **Total Balance** (`Total Income - Total Expenses`)
  - **Total Income**
  - **Total Expenses**
  - **Total Transactions**
- Set and save a monthly budget (stored per user)
- Live remaining budget tracking and overspending warning alert

### Analytics & Reporting
- Interactive **Pie Chart** (Recharts) showing category-wise expense distribution
- One-click **CSV Export** (`expenses.csv`) of transaction history for offline records

---

## Screenshots

### Login Page
![Login Page](./screenshots/login.png)

### Registration Page
![Registration Page](./screenshots/register.png)

### Dashboard
![Dashboard](./screenshots/dashboard.png)

### Budget Management & Expense Analytics
![Budget Management and Expense List](./screenshots/expense-list.png)

### MongoDB Database
![MongoDB Database](./screenshots/database.png)

### Exported CSV Output
![Downloaded CSV Output](./screenshots/downloaded-file-output.png)

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, React Router DOM, Axios, Recharts |
| **Backend** | Node.js, Express 5, JSON Web Token (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv` |
| **Database** | MongoDB, Mongoose |

---

## Project Structure

```text
SmartSpend/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── expenseController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Expense.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── expenseRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── screenshots/
│   ├── dashboard.png
│   ├── database.png
│   ├── downloaded-file-output.png
│   ├── expense-list.png
│   ├── login.png
│   └── register.png
├── .gitignore
├── LICENSE
└── README.md
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas connection string)

### 1. Clone the Repository

```bash
git clone https://github.com/theakashsp/SmartSpend.git
cd SmartSpend
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (you can copy `backend/.env.example`):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

Start the backend server:

```bash
# Production
npm start

# Development (with nodemon)
npm run dev
```

The API server runs at `http://localhost:5000`.

### 3. Frontend Setup

Open a new terminal from the repository root:

```bash
cd frontend
npm install
```

Optionally create `frontend/.env` from `frontend/.env.example` if your backend runs on a different URL:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

The app runs at `http://localhost:5173`.

---

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT token |

### Expenses (`/api/expenses`)

All expense endpoints require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/expenses` | Private | Get all transactions for the logged-in user |
| `POST` | `/api/expenses` | Private | Create a new transaction (`title`, `amount`, `category`, `type`, `date`) |
| `PUT` | `/api/expenses/:id` | Private | Update an existing transaction by ID |
| `DELETE` | `/api/expenses/:id` | Private | Delete a transaction by ID |

---

## License

This project is licensed under the [MIT License](./LICENSE).

---

## Author

**Akash SP**
- GitHub: [theakashsp](https://github.com/theakashsp)
