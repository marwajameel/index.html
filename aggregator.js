import requests

API_KEY = "YOUR_API_KEY_HERE"
url = "https://api.example.com/v1/data"

headers = {
    "Authorization": f"Bearer {API_KEY}",  # یا API کے مطابق "X-API-Key": API_KEY
    "Accept": "application/json"
}

response = requests.get(url, headers=headers, timeout=15)
response.raise_for_status()
data = response.json()

print("ڈیٹا کامیابی سے موصول ہو گیا:", data)
