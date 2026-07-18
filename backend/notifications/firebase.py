import json
import logging
import os
from pathlib import Path

import firebase_admin
from firebase_admin import credentials

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
SERVICE_ACCOUNT_PATH = BASE_DIR / "firebase" / "service-account.json"


def initialize_firebase():
    """
    Initialize Firebase Admin SDK only once.

    Priority:
    1. FIREBASE_SERVICE_ACCOUNT environment variable (Render)
    2. Local service-account.json (Development)
    """

    if firebase_admin._apps:
        return

    # Render / Production
    firebase_json = os.getenv("FIREBASE_SERVICE_ACCOUNT")

    if firebase_json:
        try:
            cred = credentials.Certificate(json.loads(firebase_json))
            firebase_admin.initialize_app(cred)
            logger.info("Firebase initialized from environment variable.")
            return

        except Exception:
            logger.exception(
                "Failed to initialize Firebase from environment variable."
            )
            raise

    # Local Development
    if SERVICE_ACCOUNT_PATH.exists():
        cred = credentials.Certificate(str(SERVICE_ACCOUNT_PATH))
        firebase_admin.initialize_app(cred)
        logger.info("Firebase initialized from local service-account.json.")
        return

    raise RuntimeError(
        "Firebase credentials not found. "
        "Set FIREBASE_SERVICE_ACCOUNT or place "
        "service-account.json in backend/firebase/."
    )