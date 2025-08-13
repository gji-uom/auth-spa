<template>
  <section class="home">
    <h2>Welcome to Auth SPA</h2>
    <p>A minimal, secure starter with Login, Registration, 2FA and Password Reset.</p>
    <div class="cta">
      <RouterLink class="btn" to="/login">Login</RouterLink>
      <RouterLink class="btn alt" to="/register">Register</RouterLink>
    </div>
  </section>
</template>

<script setup>
import { onMounted } from 'vue';
import api from '../api';
import { useRouter } from 'vue-router';
const router = useRouter();

onMounted(async () => {
  const { user } = await api.me();
  if (user) router.push('/dashboard');
});
</script>

<style scoped>
.home { text-align: center; margin-top: 3rem; }
.btn { display: inline-block; padding: .7rem 1.1rem; border-radius: 6px; border: 1px solid #333; text-decoration: none; }
.alt { margin-left: .5rem; }
.cta { margin-top: 1rem; }
</style>

