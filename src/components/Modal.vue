<template>
  <div v-if="show" class="modal-overlay" @click.self="emitClose">
    <div class="modal-content" :class="{ dark: isDark }">
      <button class="close-btn" @click="emitClose">×</button>
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps({
  show: Boolean,
  darkMode: { type: Boolean, default: false }
});
const emit = defineEmits(["close"]);

function emitClose() {
  emit("close");
}

// darkMode
const isDark = computed(() => props.darkMode);
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  color: #111;
  padding: 18px;
  border-radius: 12px;
  width: 420px;
  max-width: calc(100% - 40px);
  position: relative;
  transition: background 0.3s, color 0.3s;
}

.modal-content.dark {
  background: #1e1e1e;
  color: #fff;
}

.close-btn {
  position: absolute;
  right: 10px;
  top: 8px;
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: inherit;
}
</style>
