import requests
import time

BASE_URL = "http://localhost:8000"
HEADERS = {
    "X-API-Key": "fluxio_ai_7f2c48ea9a1b41d6833fe606e21",
    "Content-Type": "application/json"
}

def test_segment_fallback():
    print("\n--- Testando Fallback de Segmento ---")
    payload = {
        "segmento": "segmento_inexistente_123",
        "mensagem": "Olá, quem é você?",
        "nome_empresa": "Empresa Teste",
        "historico": []
    }
    response = requests.post(f"{BASE_URL}/chat/", json=payload, headers=HEADERS)
    if response.status_code == 200:
        data = response.json()
        print(f"Status: {response.status_code}")
        print(f"Segmento retornado: {data.get('segmento')}")
        if data.get('segmento') == "multissegmento":
            print("✅ Sucesso: Fallback para multissegmento funcionou.")
        else:
            print("❌ Erro: Fallback não funcionou.")
    else:
        print(f"❌ Erro na requisição: {response.status_code} - {response.text}")

def test_rate_limiting():
    print("\n--- Testando Rate Limiting (30 req/min) ---")
    print("Enviando 31 requisições rápidas...")
    payload = {
        "segmento": "multissegmento",
        "mensagem": "Ping",
        "nome_empresa": "Teste",
        "historico": []
    }
    
    for i in range(1, 32):
        response = requests.post(f"{BASE_URL}/chat/", json=payload, headers=HEADERS)
        if response.status_code == 429:
            print(f"✅ Sucesso: Requisição {i} bloqueada por Rate Limit (429).")
            return
        elif response.status_code != 200:
            print(f"❌ Erro inesperado na requisição {i}: {response.status_code}")
            return
        
    print("❌ Erro: O Rate Limit não bloqueou as 31 requisições.")

if __name__ == "__main__":
    try:
        test_segment_fallback()
        test_rate_limiting()
    except Exception as e:
        print(f"Ocorreu um erro ao rodar os testes: {e}")
