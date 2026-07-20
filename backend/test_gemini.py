import google.generativeai as genai
from django.conf import settings

genai.configure(api_key=settings.GEMINI_CHAT_API_KEY)

print("Available models:\n")

for model in genai.list_models():
    if "generateContent" in model.supported_generation_methods:
        print(model.name)