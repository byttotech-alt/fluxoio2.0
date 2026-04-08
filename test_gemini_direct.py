import os
from google import genai
from google.genai import types
from dotenv import load_dotenv
from pathlib import Path

# Fix path
BASE_DIR = Path(r"c:\Users\Arthur\Documents\ia com python\ai_saas")
load_dotenv(BASE_DIR / ".env")

api_key = os.getenv("GEMINI_API_KEY")
print(f"Testando com chave: {api_key[:8]}...")

client = genai.Client(api_key=api_key)

try:
    response = client.models.generate_content(
        model="gemini-2.0-flash",
        contents="Oi, você está funcionando?"
    )
    print("✅ RESPOSTA DA IA:")
    print(response.text)
except Exception as e:
    print(f"❌ ERRO NA IA: {e}")
