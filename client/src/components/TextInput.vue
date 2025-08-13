<template>
  <label class="field">
    <span>{{ label }}</span>
    <input :type="type" v-model="modelValueLocal" :placeholder="placeholder" @keyup.enter="$emit('enter')" />
  </label>
</template>

<script setup>
import { computed } from 'vue';
const props = defineProps({ label: String, modelValue: String, type: { type: String, default: 'text' }, placeholder: String });
const emit = defineEmits(['update:modelValue', 'enter']);
const modelValueLocal = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
});
</script>

<style scoped>
.field { display: grid; gap: .25rem; margin: .5rem 0; }
input { padding: .6rem .75rem; border: 1px solid #ccc; border-radius: 6px; }
</style>

