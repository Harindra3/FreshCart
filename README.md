# FreshCart – Full Stack Online Grocery Shopping Application

FreshCart is a full-stack online grocery shopping application developed using React.js and Python Django REST Framework.

The application provides an online platform where customers can browse grocery products, search and filter products, manage their shopping cart, place orders, track order status and submit product reviews.

It also provides vendor functionality for managing grocery products and related orders.

## 1. Project Objectives

The main objective of FreshCart is to develop an online grocery shopping platform that simplifies the grocery purchasing process.

The application provides:
- Convenient online grocery browsing.
- Product search, filtering and sorting.
- Shopping cart and order management.
- Customer and vendor functionality.
- Secure user authentication.
- Product ratings and reviews.

## 2. Technologies Used

### Frontend
- React.js 19.3.1
- JavaScript
- HTML5
- CSS3
- React Router DOM 7.18.7
- Vite 8.4.0
- Lucide React 1.88.0
- js-cookie 3.0.8

### Backend
- Python
- Django 6.1.4
- Django REST Framework 3.18.3
- Django REST Framework Simple JWT 5.5.1
- django-filter 26.2
- django-cors-headers 4.9.0
- Pillow

### Database and Development Tools
- SQLite
- Git
- GitHub
- Visual Studio Code
- npm

## 3. User Roles

FreshCart supports different user roles.

### Customer
- Register and log in.
- Browse available grocery products.
- Search and filter products.
- Add products to the shopping cart.
- Place grocery orders.
- View order history.
- Track order status.
- Review eligible purchased products.

### Vendor
- Register as a vendor.
- Access the vendor dashboard.
- Add grocery products.
- View and manage their products.
- Edit and delete their products.
- View relevant customer orders.
- Update order item status.

### Admin
- Access Django administration.
- Manage users and application data.
- Manage products and orders.

## 4. Main Application Features

### User Authentication
- Customer and vendor registration.
- User login and logout.
- JWT access and refresh token authentication.
- User profile management.
- Role-based access control.

### Product Management
- Display grocery products.
- View individual product details.
- Search by product name, brand and description.
- Filter by category, brand and rating.
- Sort by product name and price.
- Paginated product listing.
- Authenticated Deals of the Day.

### Shopping Cart
- Add products to the cart.
- Update product quantities.
- Remove cart items.
- Calculate cart totals.

### Order Management
- Place grocery orders.
- Store delivery information.
- Select a delivery slot.
- View order history.
- Track order status.
- Manage relevant order items through vendor functionality.

### Product Reviews
- Display customer reviews.
- Submit product ratings and reviews after delivery.
- Prevent duplicate reviews by the same customer.
- Edit and delete personal reviews.

### Vendor Dashboard
- Vendor registration.
- Product management.
- Vendor-specific product listing.
- View orders containing vendor products.
- Update relevant order item statuses.

## 5. Project Architecture

FreshCart follows a frontend and backend architecture.

The React frontend communicates with the Django REST Framework backend using REST APIs.

Application request flow:

1. The user interacts with the React frontend.
2. React sends an HTTP request to the Django backend.
3. Django processes and validates the request.
4. The backend performs the required business logic.
5. Data is retrieved from or saved to the database.
6. Django returns a JSON response.
7. React updates the user interface.

## 6. Backend Application Structure

The Django backend is divided into separate applications.

| Application | Responsibility |
|---|---|
| users | Registration, authentication and user profiles |
| products | Products, categories and reviews |
| cart | Shopping cart operations |
| orders | Order creation and order management |
| vendor | Vendor registration and vendor operations |

This modular structure helps organize the backend functionality.

## 7. Authentication and Authorization

FreshCart uses JSON Web Token authentication through Django REST Framework Simple JWT.

The authentication process includes:

1. The user submits login credentials.
2. Django validates the credentials.
3. The backend provides access and refresh tokens.
4. The frontend uses the access token for protected API requests.
5. The refresh token can be used to obtain a new access token.
6. Role-based permissions control access to protected operations.

## 8. Important API Endpoints

| Endpoint | Purpose |
|---|---|
| POST `/api/token/` | User login |
| POST `/api/token/refresh/` | Refresh access token |
| POST `/api/token/logout/` | Logout and blacklist refresh token |
| POST `/api/users/register/` | User registration |
| GET `/api/users/profile/` | Retrieve current user profile |
| GET `/api/products/` | Retrieve paginated products |
| GET `/api/products/<id>/` | Retrieve product details |
| `/api/cart/` | Shopping cart operations |
| POST `/api/orders/` | Create an order |
| GET `/api/orders/history/` | Retrieve order history |
| `/api/vendor/dashboard/` | Vendor dashboard |
| `/api/vendor/products/` | Vendor product operations |
| `/api/vendor/orders/` | Vendor order operations |

## 9. Database

SQLite is used as the development database.

The application manages information related to:
- Users and profiles.
- Vendors.
- Products and categories.
- Shopping cart items.
- Orders and order items.
- Product reviews.

The database is created through Django migrations.

## 10. Project Folder Structure

```text
FreshCart/
│
├── backend/
│   ├── cart/
│   ├── config/
│   ├── orders/
│   ├── products/
│   ├── users/
│   ├── vendor/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   └── db.sqlite3
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── .env.example
│   └── index.html
│
├── .gitignore
└── README.md
```

## 11. Installation and Setup

### Prerequisites
- Python
- Node.js
- npm
- Git

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd FreshCart
```

### Step 2: Set up the backend

```powershell
cd backend
py -m venv env
.\env\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Create your local environment file using `.env.example` and configure your development settings.

Run database migrations:

```powershell
python manage.py migrate
```

Load sample products:

```powershell
python manage.py seed_products
```

Start the backend:

```powershell
python manage.py runserver 8001
```

Backend URL:

`http://127.0.0.1:8001`

### Step 3: Set up the frontend

Open a new terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
```

Configure the frontend environment variable:

```env
VITE_API_BASE_URL=http://127.0.0.1:8001
```

Start the frontend:

```powershell
npm run dev -- --host 127.0.0.1 --port 3000
```

Frontend URL:

`http://127.0.0.1:3000`

## 12. Testing and Development

The project includes development checks such as:

- Django system checks.
- Python code compilation checks.
- Frontend production build.
- Frontend linting.

Commands:

Backend:

```powershell
python manage.py check
```

Frontend:

```powershell
npm run build
npm run lint
```

## 13. Security Considerations

- JWT authentication is used for protected API operations.
- Role-based permissions restrict user operations.
- Environment variables are used for configuration.
- Real secret keys and credentials must not be committed to GitHub.
- Production deployment requires secure settings and appropriate database configuration.

## 14. Learning Outcomes

Through the development of FreshCart, I gained practical experience in:

- Developing user interfaces using React.
- Building REST APIs using Django REST Framework.
- Connecting React with Django.
- Implementing JWT authentication.
- Working with database models and relationships.
- Implementing search, filtering, sorting and pagination.
- Developing shopping cart and order workflows.
- Implementing role-based authorization.
- Debugging frontend and backend integration issues.

## 15. Deployment

Live deployment is currently being prepared.

Planned deployment platforms:

- Frontend: Vercel
- Backend: Render
- Production database: To be configured

Live Website: To be added after successful deployment.

GitHub Repository: To be added.

## 16. Author

**Harindra Yasam**

Project: FreshCart – Full Stack Online Grocery Shopping Application