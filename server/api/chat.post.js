import axios from 'axios';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { message } = body;

  try {
    // Step 1: Call Local LLM (using Open WebUI API)
    const llmResponse = await callLocalLLM(message);
    
    // Step 2: Extract location from LLM response
    const location = extractLocation(llmResponse);
    
    if (!location) {
      return {
        success: false,
        message: 'Tidak dapat menemukan lokasi dalam pertanyaan'
      };
    }

    // Step 3: Get Google Maps data
    const mapsData = await getGoogleMapsData(location);
    
    return {
      success: true,
      llm_response: llmResponse,
      location: location,
      maps_data: mapsData
    };

  } catch (error) {
    console.error('API Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
});

async function callLocalLLM(prompt) {
  // Using Open WebUI API
  const response = await axios.post('http://localhost:3000/api/v1/chat', {
    model: "llama2", // or your chosen model
    messages: [
      {
        role: "user",
        content: `User mencari rekomendasi tempat: "${prompt}". Berikan respons dengan format yang jelas dan sertakan nama tempat dan lokasinya.`
      }
    ]
  }, {
    headers: {
      'Authorization': `Bearer ${process.env.OPEN_WEBUI_API_KEY}`,
      'Content-Type': 'application/json'
    }
  });

  return response.data.choices[0].message.content;
}

function extractLocation(llmResponse) {
  // Simple location extraction - you can improve this with NLP
  const locations = ['jakarta', 'bandung', 'surabaya', 'bali', 'yogyakarta'];
  const found = locations.find(loc => 
    llmResponse.toLowerCase().includes(loc)
  );
  return found || 'jakarta'; // default fallback
}

async function getGoogleMapsData(location) {
  const apiKey = process.env.VUE_APP_GOOGLE_API_KEY;
  
  // Geocoding to get coordinates
  const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(location)}&key=${apiKey}`;
  
  const geocodeResponse = await axios.get(geocodeUrl);
  const { results } = geocodeResponse.data;
  
  if (!results.length) {
    throw new Error('Lokasi tidak ditemukan');
  }

  const { geometry } = results[0];
  const coordinates = geometry.location;

  // Places search for recommendations
  const placesUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=restaurants+in+${encodeURIComponent(location)}&key=${apiKey}`;
  
  const placesResponse = await axios.get(placesUrl);
  const places = placesResponse.data.results.slice(0, 5); // Limit to 5 results

  return {
    coordinates,
    places,
    formatted_address: results[0].formatted_address,
    embed_url: `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(location)}`,
    direct_url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`
  };
}