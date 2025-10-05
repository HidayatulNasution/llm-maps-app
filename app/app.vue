<template>
  <div>
    <header>
      <h1>LLM + Google Maps Integration</h1>
      <p>Tanya tentang tempat makan, wisata, dll.</p>
    </header>
    
    <main>
      <ChatMaps />
    </main>
  </div>
</template>

<script setup>
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #f8f9fa;
}

header {
  background: white;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
</style>