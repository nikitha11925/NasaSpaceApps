const ML_API_URL = 'http://localhost:8000/predict';
const GEMINI_API_URL = 'http://localhost:5001/generate-summary';

export async function fetchPrediction(requestData) {
  try {
    console.log('📤 Step 1: Calling ML Model...');
    
    const mlResponse = await fetch(ML_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        latitude: requestData.latitude,
        longitude: requestData.longitude,
        date: requestData.date,
        activity: requestData.activity
      })
    });

    if (!mlResponse.ok) {
      throw new Error('ML Model failed');
    }

    const mlData = await mlResponse.json();
    console.log('✅ ML Response:', mlData);

    console.log('📤 Step 2: Calling Gemini...');
    
    const geminiResponse = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        metrics: mlData.metrics,
        activity: requestData.activity
      })
    });

    const geminiData = await geminiResponse.json();
    console.log('✅ Gemini Response:', geminiData);

    return {
      state: determineAnimation(mlData.metrics),
      recommendation: geminiData.title,
      summary: geminiData.description,
      metrics: mlData.metrics
    };
    
  } catch (error) {
    console.error('❌ Error:', error);
    alert('Backend error: ' + error.message);
    throw error;
  }
}

function determineAnimation(metrics) {
  if (metrics.rain.chance > 0.7) return 'veryWet';
  if (metrics.heat.chance > 0.7) return 'veryHot';
  if (metrics.cold.chance > 0.7) return 'veryCold';
  if (metrics.wind.chance > 0.7) return 'veryWindy';
  return null;
}
