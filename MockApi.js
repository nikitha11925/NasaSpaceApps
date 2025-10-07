export const fetchMockPrediction = (request) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const weatherStates = ['veryHot', 'veryCold', 'veryWindy', 'veryWet', 'veryUncomfortable'];
      const randomState = weatherStates[Math.floor(Math.random() * weatherStates.length)];

      let result = {
        state: randomState,
        recommendation: `Conditions are ${randomState.replace('very', '')} for ${request.activity}`,
        summary: `Our model predicts the weather will be ${randomState.replace('very', '')}.`,
        metrics: {
          rain: { chance: Math.random(), type: 'Light Rain', precipitation: '10 mm', humidity: '60%' },
          heat: { chance: Math.random(), maxTemp: '25°C', feelsLike: '26°C', uvIndex: '5/10' },
          cold: { chance: Math.random(), minTemp: '15°C', feelsLike: '14°C', frostRisk: 'Low' },
          wind: { chance: Math.random(), speed: '20 km/h', direction: 'N', gusts: '30 km/h' },
          humidity: '65%',
          visibility: '10 km',
        }
      };
      
      resolve(result);
    }, 1500);
  });
};

