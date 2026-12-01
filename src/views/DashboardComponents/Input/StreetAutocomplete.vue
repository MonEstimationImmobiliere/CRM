<template>
  <div class="floating-label-wrapper">
    <DynamicLabelUI
      v-slot="{ inputId }"
      v-model="localValue"
      text="Rue"
      color="#59677a"
      activeColor="#245ac4"
      :disabled="!codeInsee"
    >
      <el-autocomplete
        :id="inputId"
        v-model="localValue"
        size="large"
        :fetch-suggestions="queryStreets"
        :debounce="500"
        :suffix-icon="Search"
        clearable
        @clear="handleClear"
        @select="handleSelect"
        :disabled="!codeInsee"
      >
        <template #default="{ item }">
          <div v-html="highlightMatch(item.value, localValue)" />
        </template>
      </el-autocomplete>
    </DynamicLabelUI>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { Search } from '@element-plus/icons-vue';
// @ts-ignore
import axios from 'axios';
import API_URL from '@/utils/API_URL';

import { PropType } from 'vue';

const props = defineProps({
  modelValue: {
    type: Object as PropType<{ value: string } | null>,
    default: null,
  },
  codeInsee: {
    type: String,
    required: true,
  },
  prospection: Boolean,
});

const emit = defineEmits(['update:modelValue', 'select', 'clear']);

const localValue = computed({
  get: () => props.modelValue?.value || '',
  set: newValue => {
    // Si l'utilisateur efface tout à la main → on considère que la rue est vide
    if (!newValue) {
      emit('update:modelValue', null);
      emit('clear'); // on aligne le comportement avec la croix
    } else {
      // Sinon on garde l'ancien objet et on ne modifie que value
      emit('update:modelValue', {
        ...(props.modelValue || {}),
        value: newValue,
      });
    }
  },
});

const queryStreets = (
  queryString: string,
  // eslint-disable-next-line no-unused-vars
  cb: (results: { value: string; idFantoir: string }[]) => void
): void => {
  if (!props.codeInsee || queryString.length < 3) {
    cb([]);
  }

  axios
    .get(`${API_URL}/addresses/${props.codeInsee}/nom_voie/${queryString}`,
      props.prospection ? { params: { prospection: 1 } } : undefined)
    .then(response => {
      const data = response.data;
      const results = data.map((item: any) => ({
        value: item.nom_voie,
        idFantoir: item.id_fantoir,
      }));
      cb(results);
    })
    .catch(error => {
      console.error('Error fetching streets:', error);
      cb([]);
    });
};

const handleSelect = (selectedItem: any) => {
  emit('update:modelValue', selectedItem);
  emit('select', selectedItem);
};

const handleClear = () => {
  emit('update:modelValue', null);
  emit('clear');
};

const highlightMatch = (value: any, query: any) => {
  if (!query) return value;

  const index = value.toLowerCase().indexOf(query.toLowerCase());
  if (index !== -1) {
    const beforeMatch = value.substring(0, index);
    const matched = value.substring(index, index + query.length);
    const afterMatch = value.substring(index + query.length);
    return `${beforeMatch}<b>${matched}</b>${afterMatch}`;
  }
  return value;
};

// Watcher pour réinitialiser la rue quand le code INSEE change (ville supprimée)
watch(
  () => props.codeInsee,
  (newCodeInsee, oldCodeInsee) => {
    // Si le code INSEE devient null/undefined ou change, vider la rue
    if (!newCodeInsee || newCodeInsee !== oldCodeInsee) {
      emit('update:modelValue', null);
    }
  }
);
</script>
<style scoped></style>
