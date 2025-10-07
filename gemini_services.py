from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import google.generativeai as genai
import os
import json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

API_KEY = os.getenv('GEMINI_API_KEY', 'YOUR_KEY_HERE')
genai.configure(api_key=API_KEY)
model = genai.GenerativeModel('gemini-pro')

@app.get("/")
def home():
    return {"status": "running"}

@app.post("/generate-summary")
def generate_summary(data: dict):
    metrics = data.get('metrics', {})
    activity = data.get('activity', 'activity')
    
    rain = metrics.get('rain', {})
    heat = metrics.get('heat', {})
    
    rain_chance = rain.get('chance', 0) * 100
    temp = heat.get('maxTemp', 'N/A')
    
    prompt = "Weather: Rain " + str(int(rain_chance)) + "%, Temp " + str(temp) + ". Good for " + activity + "? Reply JSON: {\"title\": \"text\", \"description\": \"50-100 word explanation\"}"
    
    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        
        if '```':
            text = text.split('```')[1].replace('json', '').strip()
        
        result = json.loads(text)
        return result
    except:
        return {"title": "Weather for " + activity, "description": "Rain " + str(int(rain_chance)) + "%, Temp " + str(temp)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5001)
