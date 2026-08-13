import json
import logging
import os
from pathlib import Path

import firebase_admin
from firebase_admin import credentials

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
MOBILE_SERVICE_ACCOUNT_PATH = BASE_DIR / "firebase" / "mobile-service-account.json"
WEB_SERVICE_ACCOUNT_PATH = BASE_DIR / "firebase" / "web-service-account.json"


def initialize_firebase():
    """
    Initialize Firebase Admin SDK only once.

    Priority:
    1. FIREBASE_SERVICE_ACCOUNT environment variable (Render)
    2. Local mobile-service-account.json (Development)
    """

    if firebase_admin._apps:
        return

    # Render / Production
    firebase_json = os.getenv("FIREBASE_SERVICE_ACCOUNT")

    if firebase_json:
        try:
            cred = credentials.Certificate(json.loads(firebase_json))
            firebase_admin.initialize_app(cred)
            logger.info("Mobile Firebase initialized from environment variable.")
            return

        except Exception:
            logger.exception(
                "Failed to initialize mobile Firebase from environment variable."
            )
            raise

    # Local Development
    if MOBILE_SERVICE_ACCOUNT_PATH.exists():
        cred = credentials.Certificate(str(MOBILE_SERVICE_ACCOUNT_PATH))
        app = firebase_admin.initialize_app(cred)
        logger.info("Mobile Firebase initialized from local mobile-service-account.json.")
        return app

    raise RuntimeError(
        "Mobile Firebase credentials not found. "
        "Set FIREBASE_SERVICE_ACCOUNT or place "
        "mobile-service-account.json in backend/firebase/."
    )

def initialize_web_firebase():
    """
    Initialize the Web Firebase Admin SDK app.
    This uses the separate protrack-web Firebase project.
    """

    try:
        return firebase_admin.get_app("web")
    except ValueError:
        pass

    ## prod
    firebase_json = os.getenv("FIREBASE_WEB_SERVICE_ACCOUNT")
    if firebase_json:
        try:
            cred = credentials.Certificate(json.loads(firebase_json))
            app = firebase_admin.initialize_app(cred, name="web",)
            logger.info("Web Firebase initializes from FIREBASE_WEB_SERVICE_ACCOUNT")
            return app
        except Exception:
            logger.exception("Failed to initialize web Firebase from environment variable")
            raise

    ## local
    if WEB_SERVICE_ACCOUNT_PATH.exists():

        cred = credentials.Certificate(str(WEB_SERVICE_ACCOUNT_PATH))
        app = firebase_admin.initialize_app(cred, name="web",)
        logger.info("Web Firebase initialized from local web-service-account.json")
        return app

    raise RuntimeError(
        "Web Firebase credentials not found. "
        "Set FIREBASE_WEB_SERVICE_ACCOUNT or place "
        "web-service-account.json in backend/firebase/."
    )
    