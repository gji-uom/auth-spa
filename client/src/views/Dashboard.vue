<template>
  <div>
    <h2>Dashboard</h2>
    <p v-if="!user">Loading...</p>
    <div v-else>
      <p>Welcome, {{ user.email }}.</p>
      <p>2FA: <strong>{{ user.twoFAEnabled ? 'Enabled' : 'Disabled' }}</strong></p>
      <button @click="logout">Logout</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';
import { useRouter } from 'vue-router';

const router = useRouter();
const user = ref(null);

onMounted(async () => {
  const res = await api.me();
  if (!res.user) return router.push('/login');
  user.value = res.user;
});

async function logout() {
  await api.logout();
  router.push('/');
}
</script>

<style scoped>
button { padding: .5rem .8rem; margin-top: .5rem; }
</style>

