<template>
  <div class="view-controls" role="group" aria-label="Mode d’affichage">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="view-option"
      :disabled="option.disabled"
      :aria-label="option.label"
      :aria-pressed="modelValue === option.value"
      @click="select(option)"
    >
      <el-icon aria-hidden="true"><component :is="option.icon" /></el-icon>
      <span>{{ option.label }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue';

export interface ViewToggleOption {
  value: string;
  label: string;
  icon: Component;
  disabled?: boolean;
}

defineProps<{
  modelValue: string;
  options: ViewToggleOption[];
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const select = (option: ViewToggleOption) => {
  if (option.disabled) return;
  emit('update:modelValue', option.value);
};
</script>

<style scoped>
.view-controls {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
  padding: 3px;
  max-width: 100%;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.view-option {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 10px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--el-text-color-regular);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.view-option:hover:enabled {
  background: var(--el-bg-color);
}

.view-option[aria-pressed='true'] {
  background: var(--el-bg-color);
  color: #214fa8;
  border-color: var(--el-border-color);
  font-weight: 600;
}

.view-option:disabled {
  opacity: .5;
  cursor: not-allowed;
}

@media (pointer: coarse) {
  .view-option {
    min-height: 44px;
  }
}
</style>
