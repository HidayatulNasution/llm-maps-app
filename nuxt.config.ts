export default defineNuxtConfig({
  runtimeConfig: {
    googleApiKey: process.env.VUE_APP_GOOGLE_API_KEY,
    openWebuiApiKey: process.env.OPEN_WEBUI_API_KEY,
    
    // Security headers
    public: {
      googleApiKey: process.env.VUE_APP_GOOGLE_API_KEY
    }
  },
  
  // Security headers
  app: {
    head: {
      script: [
        {
          src: `https://maps.googleapis.com/maps/api/js?key=${process.env.VUE_APP_GOOGLE_API_KEY}&libraries=places`,
          defer: true
        }
      ]
    }
  }
});