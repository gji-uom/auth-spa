<template>
  <div>
    <h2>Password Reset</h2>
    <div v-if="!token">
      <p>Request a password reset link.</p>
      <TextInput label="Email" v-model="email" type="email" />
      <button @click="request">Send reset link</button>
    </div>

    <div v-else>
      <p>Enter a new password for your account.</p>
      <TextInput label="New password" v-model="password" type="password" />
      <button @click="reset">Reset Password</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import TextInput from '../components/TextInput.vue';
import api from '../api';

const email = ref('');
const password = ref('');
const token = ref('');

onMounted(() => {
  const params = new URLSearchParams(location.search);
  token.value = params.get('token') || '';
});

async function request() {
  await api.forgotPassword(email.value);
  alert('If that email exists, a reset link was sent (check server console in demo).');
}

async function reset() {
  await api.resetPassword(token.value, password.value);
  alert('Password reset! You can now log in.');
}
</script>

<style scoped>
button { padding: .5rem .8rem; margin-top: .5rem; }
</style>

