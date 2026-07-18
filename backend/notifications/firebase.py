from pathlib import Path

import firebase_admin
from firebase_admin import credentials


BASE_DIR = Path(__file__).resolve().parent.parent

SERVICE_ACCOUNT_PATH = (
    BASE_DIR
    / "firebase"
    / "service-account.json"
)


if not firebase_admin._apps:
    cred = credentials.Certificate(str(SERVICE_ACCOUNT_PATH))
    firebase_admin.initialize_app(cred)