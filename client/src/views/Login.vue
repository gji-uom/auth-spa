<template>
  <div>
    <h2>Login</h2>
    <TextInput label="Email" v-model="email" type="email" />
    <TextInput label="Password" v-model="password" type="password" />
    <button @click="login">Login</button>

    <p><RouterLink to="/reset-password">Forgot your password?</RouterLink></p>

    <div v-if="need2fa" class="twofa">
      <TextInput label="2FA code" v-model="code" />
      <button @click="verify2fa">Verify</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import TextInput from '../components/TextInput.vue';
import api from '../api';
import { useRouter } from 'vue-router';

const email = ref('');
const password = ref('');
const code = ref('');
const need2fa = ref(false);
const tempToken = ref('');
const router = useRouter();

async function login() {
  const data = await api.login(email.value, password.value);
  if (data.require2fa) {
    need2fa.value = true;
    tempToken.value = data.tempToken;
  } else {
    router.push('/dashboard');
  }
}

async function verify2fa() {
  await api.twoFAVerify({ code: code.value, tempToken: tempToken.value });
  router.push('/dashboard');
}
</script>

<style scoped>
.twofa { margin-top: 1rem; }
button { padding: .5rem .8rem; margin-top: .5rem; }
</style>

