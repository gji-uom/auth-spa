<template>
  <div>
    <h2>Register</h2>
    <TextInput label="Email" v-model="email" type="email" />
    <TextInput label="Password" v-model="password" type="password" />
    <button @click="register">Create account</button>

    <div v-if="qr" class="qr">
      <p>Scan this QR in your authenticator app, then enter the 6-digit code below to enable 2FA.</p>
      <img :src="qr" alt="2FA QR" />
      <TextInput label="Authenticator code" v-model="code" />
      <button @click="confirm2FA">Confirm 2FA</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import TextInput from '../components/TextInput.vue';
import api from '../api';

const email = ref('');
const password = ref('');
const code = ref('');
const qr = ref(null);

async function register() {
  const { user } = await api.register(email.value, password.value);
  const setup = await api.twoFASetup(user.email);
  qr.value = setup.qr; // show QR for setup
}

async function confirm2FA() {
  await api.twoFAVerify({ code: code.value, email: email.value });
  alert('2FA enabled! You can now log in.');
}
</script>

<style scoped>
button { padding: .5rem .8rem; margin-top: .5rem; }
.qr { margin-top: 1rem; }
img { max-width: 200px; display:block; }
</style>

