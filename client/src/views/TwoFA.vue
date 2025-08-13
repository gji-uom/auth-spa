<template>
  <div>
    <h2>Two-Factor Verification</h2>
    <p>Enter the 6-digit code from your authenticator app.</p>
    <TextInput label="Code" v-model="code" />
    <button @click="verify">Verify</button>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import TextInput from '../components/TextInput.vue';
import api from '../api';

const code = ref('');
async function verify() {
  // This view is optional (we do inline on Login.vue). Left here if you want a dedicated route.
  alert('Use the inline verifier on the Login page in this starter.');
}
</script>

