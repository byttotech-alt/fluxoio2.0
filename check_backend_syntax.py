import sys
import os

# Add ai_saas to path
sys.path.append(r"C:\Users\Arthur\Documents\ia com python\ai_saas")

try:
    from app.main import app
    print("✅ App importado com sucesso!")
except Exception as e:
    print(f"❌ Erro ao importar app: {e}")
    import traceback
    traceback.print_exc()
