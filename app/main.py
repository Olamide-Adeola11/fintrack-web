from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import check_database_connection
from app.routes import transactions
from app.routes import users
from app.routes import categories
from app.routes import savings
from app.routes import budgets
from app.routes import dashboard
from app.routes import reports


app = FastAPI(
    title = "Personal Finance Tracker",
    description = "A simple API for managing personal finances",
    version = "1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(
    transactions.router,
    prefix="/api/transactions",
    tags=["Transactions"]
)

app.include_router(
    users.router,
    prefix="/api/users",
    tags=["Users"]
)

app.include_router(
    categories.router,
    prefix="/api/categories",
    tags=["Categories"]
)

app.include_router(
    savings.router,
    prefix="/api/savings",
    tags=["Savings"]
)

app.include_router(
    budgets.router,
    prefix="/api/budgets",
    tags=["Budgets"]
)

app.include_router(
    dashboard.router,
    prefix="/api/dashboard",
    tags=["Dashboard"]
)

app.include_router(
    reports.router,
    prefix="/api/reports",
    tags=["Reports"]
)


@app.get("/")
def home():
    return {"message": "Welcome to the Personal Finance Tracker API!",
            "status": "API is running smoothly."
            }

@app.get("/health/database")
def health_database():
    if check_database_connection():
        return {
            "database": "MongoDB",
            "status": "Database connection is healthy."
            }
    else:
        return {
            "database": "MongoDB",
            "status": "Database connection failed."
            }