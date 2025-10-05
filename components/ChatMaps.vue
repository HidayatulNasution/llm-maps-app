<template>
  <div class="container">
    <div class="chat-section">
      <h2>Ask about Places</h2>
      <div class="chat-messages">
        <div 
          v-for="(msg, index) in messages" 
          :key="index" 
          :class="['message', msg.role]"
        >
          {{ msg.content }}
        </div>
      </div>
      
      <div class="input-section">
        <input 
          v-model="userInput" 
          @keyup.enter="sendMessage"
          placeholder="Tanya tentang tempat makan di Jakarta..."
        />
        <button @click="sendMessage" :disabled="loading">
          {{ loading ? 'Loading...' : 'Send' }}
        </button>
      </div>
    </div>

    <div class="maps-section" v-if="currentLocation">
      <h3>Location: {{ currentLocation }}</h3>
      
      <!-- Embedded Map -->
      <div class="map-container">
        <iframe
          width="100%"
          height="400"
          frameborder="0"
          style="border:0"
          :src="mapEmbedUrl"
          allowfullscreen>
        </iframe>
      </div>

      <!-- Places Recommendations -->
      <div class="places-list" v-if="places.length">
        <h4>Recommended Places:</h4>
        <div 
          v-for="place in places" 
          :key="place.place_id"
          class="place-item"
        >
          <h5>{{ place.name }}</h5>
          <p>{{ place.formatted_address }}</p>
          <p>Rating: {{ place.rating }}/5</p>
        </div>
      </div>

      <!-- Direct Link -->
      <div class="direct-link">
        <a :href="directMapUrl" target="_blank" class="link-button">
          Open in Google Maps
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
const userInput = ref('');
const messages = ref([]);
const loading = ref(false);
const currentLocation = ref(null);
const mapEmbedUrl = ref('');
const directMapUrl = ref('');
const places = ref([]);

const sendMessage = async () => {
  if (!userInput.value.trim() || loading.value) return;

  const userMessage = userInput.value;
  messages.value.push({ role: 'user', content: userMessage });
  userInput.value = '';
  loading.value = true;

  try {
    const response = await $fetch('/api/chat', {
      method: 'POST',
      body: { message: userMessage }
    });

    if (response.success) {
      messages.value.push({ 
        role: 'assistant', 
        content: response.llm_response 
      });

      // Update maps data
      currentLocation.value = response.location;
      mapEmbedUrl.value = response.maps_data.embed_url;
      directMapUrl.value = response.maps_data.direct_url;
      places.value = response.maps_data.places || [];
    } else {
      messages.value.push({ 
        role: 'assistant', 
        content: 'Maaf, terjadi error: ' + response.error 
      });
    }
  } catch (error) {
    messages.value.push({ 
      role: 'assistant', 
      content: 'Error: ' + error.message 
    });
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  padding: 20px;
}

.chat-section {
  border: 1px solid #ddd;
  padding: 20px;
  border-radius: 10px;
}

.chat-messages {
  height: 400px;
  overflow-y: auto;
  margin-bottom: 20px;
}

.message {
  margin: 10px 0;
  padding: 10px;
  border-radius: 5px;
}

.message.user {
  background: #e3f2fd;
  text-align: right;
}

.message.assistant {
  background: #f5f5f5;
}

.input-section {
  display: flex;
  gap: 10px;
}

.input-section input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.input-section button {
  padding: 10px 20px;
  background: #4285f4;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.maps-section {
  border: 1px solid #ddd;
  padding: 20px;
  border-radius: 10px;
}

.map-container {
  margin: 20px 0;
}

.places-list {
  margin-top: 20px;
}

.place-item {
  border: 1px solid #eee;
  padding: 10px;
  margin: 10px 0;
  border-radius: 5px;
}

.link-button {
  display: inline-block;
  padding: 10px 20px;
  background: #34a853;
  color: white;
  text-decoration: none;
  border-radius: 5px;
  margin-top: 10px;
}
</style>