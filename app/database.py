
import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

MONGO_URL = os.getenv("MONGODB_URI", "mongodb://localhost:27017")

client = MongoClient(
    MONGO_URL,
    serverSelectionTimeoutMS=5000
)

database = client["finance_tracker"]

users_collection = database["users"]
transactions_collection = database["transactions"]
categories_collection = database["categories"]
savings_goals_collection = database["savings_goals"]
budgets_collection = database["budgets"]


def check_database_connection():
    try:
        client.admin.command("ping")
        return True
    except Exception:
        return False
