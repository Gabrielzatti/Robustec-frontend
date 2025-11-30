<template>
  <div class="min-h-screen flex flex-col">
    <HeaderBar />
    <main class="flex-1">
      <RouterView />
    </main>
    <footer class="py-10 text-center text-sm text-gray-500">© {{ new Date().getFullYear() }} Robustec — Todos os direitos reservados.</footer>
  </div>
</template>
<script setup>
import HeaderBar from './components/HeaderBar.vue'
</script>
