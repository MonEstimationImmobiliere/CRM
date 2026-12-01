<template>
  <div class="dynamic-label-wrapper" :class="{ disabled: isDisabled }">
    <label :for="inputId" :class="{ active: isFocused || modelValue }" :style="labelStyle">
      {{ text }}
    </label>
    <div
      @focusin="!isDisabled && (isFocused = true)"
      @focusout="!isDisabled && (isFocused = false)"
      style="width: 100%;"
    >
      <slot :input-id="inputId" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, useId } from 'vue';

interface Props {
  modelValue?: string | number;
  text: string;
  color?: string;
  activeColor?: string;
  disabled?: boolean;
}

const props = defineProps<Props>();

const inputId = useId();
const isFocused = ref(false);

const labelStyle = computed(() => {
  if (props.disabled) {
    return {
      color: '#ccc', // Change label color when disabled
      backgroundColor: '#f5f7fa', // Set the background color when disabled
    };
  }

  return {
    color: isFocused.value || props.modelValue ? props.activeColor : props.color,
  };
});

const isDisabled = computed(() => props.disabled);
</script>

<style scoped>
.dynamic-label-wrapper {
  position: relative;
  max-width: 100%;
}

.dynamic-label-wrapper label {
  position: absolute;
  top: 50%;
  left: 12px;
  transform: translateY(-50%);
  transition: 0.2s ease all;
  pointer-events: none;
  background: white;
  padding: 0 4px;
  font-size: 14px;
  z-index: 1;
}

.dynamic-label-wrapper label.active {
  top: -8px;
  left: 8px;
  font-size: 12px;
  z-index: 1;
}

.dynamic-label-wrapper.disabled label {
  pointer-events: none; /* Disable interaction with label */
}

.dynamic-label-wrapper.disabled label.active {
  top: 50%; /* Keep label in place if disabled */
  left: 12px;
  font-size: 14px;
}

.dynamic-label-wrapper.disabled div {
  background-color: #f5f7fa; /* Disabled background color for the input */
}
</style>
