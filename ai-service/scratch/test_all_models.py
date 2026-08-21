import httpx
import asyncio
import os

API_KEY = os.getenv("GEMINI_API_KEY", "")

async def test_key():
    models_to_test = [
        "gemini-2.5-pro",
        "gemini-2.0-flash",
        "gemini-2.0-flash-lite",
        "gemini-1.5-flash",
        "gemini-1.5-pro"
    ]
    
    async with httpx.AsyncClient(timeout=10.0) as client:
        for m in models_to_test:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={API_KEY}"
            payload = {
                "contents": [{
                    "parts": [{"text": "Hello! Reply with OK."}]
                }]
            }
            try:
                res = await client.post(url, json=payload)
                print(f"Model '{m}' -> Status {res.status_code}")
                if res.status_code == 200:
                    text = res.json().get('candidates', [{}])[0].get('content', {}).get('parts', [{}])[0].get('text')
                    print(f"   Response: {text.strip()}\n")
                else:
                    print(f"   Error: {res.json().get('error', {}).get('message')}\n")
            except Exception as e:
                print(f"   Connection error: {e}\n")

if __name__ == "__main__":
    asyncio.run(test_key())
