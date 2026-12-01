<template>
  <Teleport to="body">
    <el-drawer
      :model-value="store.isDialogVisible"
      :before-close="closeDialog"
      size="min(100%, clamp(38rem, 42vw, 54rem))"
      :show-close="false"
      class="property-drawer"
    >
      <template #header="{ titleId }">
        <div class="header-container">
          <el-button
            circle
            :icon="Close"
            :loading="saveInProgress"
            aria-label="Fermer la fiche"
            title="Fermer la fiche"
            @click="closeDialog()"
          />
          <div class="property-heading">
            <h2 :id="titleId" class="title-header">{{ dialogTitle }}</h2>
            <p v-if="store.selectedProperty?.unit?.apart_number">
              Appartement {{ store.selectedProperty.unit.apart_number }}
            </p>
          </div>
          <el-button
            circle
            :icon="isFavorite ? StarFilled : Star"
            aria-label="Favori"
            :aria-pressed="isFavorite"
            :title="isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
            @click="toggleFavorite"
          />
        </div>
      </template>

      <el-form
        v-if="store.selectedProperty"
        :model="store.selectedProperty"
        label-position="top"
        class="property-form"
        @keydown.enter="handleFieldEnter"
        @submit.prevent
      >
        <el-tabs v-model="activeTab" class="property-tabs">
          <el-tab-pane label="Caractéristiques" name="characteristics">
            <CharacteristicsTab
              :property-type="propertyType"
              @open-unit-dialog="openUnitDialog"
              @edit-unit="openEditUnitDialog"
              @type-confirmed="handleSaveProperty"
            />
          </el-tab-pane>

          <el-tab-pane label="Contact" name="contact">
            <ContactTab />
            <ProspectionSection
              v-if="store.isDialogVisible && prospectionTarget"
              :target="prospectionTarget"
              :collective="collectiveProspection"
            />
            <ProspectionSupervisionSection
              v-if="store.isDialogVisible && activeTab === 'contact' && prospectionTarget && collectiveProspection"
              :target="prospectionTarget"
            />
          </el-tab-pane>

          <el-tab-pane label="Commentaires" name="comments" :disabled="isTypeUndefined">
            <CommentsTab />
          </el-tab-pane>

          <el-tab-pane label="Rappels" name="reminders" :disabled="isTypeUndefined">
            <RemindersTab @open-reminder-dialog="openReminderDialog" />
          </el-tab-pane>
          <el-tab-pane label="Estimation" name="automatic-estimate">
            <AutomaticEstimateTab v-if="store.isDialogVisible && activeTab === 'automatic-estimate'"
              :key="store.selectedProperty.id ?? 0" :property-id="Number(store.selectedProperty.id ?? 0)"
              :dirty="propertyHasChanges" :saving="saveInProgress" @save-property="handleSaveProperty"
              @estimate-updated="refreshUnitDvf" />
          </el-tab-pane>
          <el-tab-pane label="Historique DVF" name="dvf-history">
            <DvfHistoryTab v-if="store.isDialogVisible && activeTab === 'dvf-history'"
              :key="store.selectedProperty.id ?? 0"
              :commune="store.selectedProperty.code_insee" :street="store.selectedProperty.id_fantoir"
              :number="store.selectedProperty.numero" :suffix="store.selectedProperty.rep"
              :market-street="store.selectedProperty.prospection_street_key"
              :sold-price-per-m2="store.selectedProperty.dernier_prix_vente_m2"
              :unit="Number(store.selectedProperty.unit_id) > 0"
              :property-id="Number(store.selectedProperty.id)"
              :unit-type="store.selectedProperty.property_type" :links-revision="unitDvfRevision"
              @links-changed="refreshUnitDvf" @unit-lot-loaded="updateLoadedUnitLot"
              @create-unit="openDvfUnitDialog" @open-unit="openLinkedUnit" />
          </el-tab-pane>
        </el-tabs>
      </el-form>
    </el-drawer>

    <ReminderFormDialog
      v-model:visible="showReminderDialog"
      :editing-reminder="null"
      :saving="savingReminder"
      @save="handleSaveReminder"
    />

    <UnitDialog v-model="showUnitDialog" :editing-unit="editingUnit" :initial-values="dvfUnitDraft?.sale"
      :saving="savingUnit" @save="handleSaveUnit" />
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue';
import { ElForm, ElButton, ElDrawer, ElMessage, ElTabs, ElTabPane } from 'element-plus';
import { Close, Star, StarFilled } from '@element-plus/icons-vue';
import { usePropertyStore } from '@/stores/propertyHome';
import { useDashboardStore } from '@/stores/dashboard';
import { useProspectionScopeStore } from '@/stores/prospectionScope';
import { UnitService } from '@/api';

import ContactTab from './ContactTab.vue';
import ProspectionSection from './ProspectionSection.vue';
import ProspectionSupervisionSection from './ProspectionSupervisionSection.vue';
import { getPersonalPropertyTarget } from '@/api/personal-property.service';
import CharacteristicsTab from './CharacteristicsTab.vue';
import CommentsTab from './CommentsTab.vue';
import RemindersTab from './RemindersTab.vue';
import AutomaticEstimateTab from './AutomaticEstimateTab.vue';
import DvfHistoryTab from './DvfHistoryTab.vue';
//import PropertyReminderForm from '../PropertyReminderForm.vue';
import ReminderFormDialog from '@/views/Reminders/components/ReminderFormDialog.vue';
import { useRemindersStore } from '@/stores/reminders';
import UnitDialog from '../UnitDialog.vue';
import type { DvfUnitDraft } from '@/types/unit';

const store = usePropertyStore();
const dashboardStore = useDashboardStore();
const isFavorite = computed(() => store.isFavorite(store.selectedProperty));
function refreshUnitDvf() {
  dashboardStore.lastSearchParams = null;
  void dashboardStore.querySearchAddress();
}
function updateLoadedUnitLot(lot: string | null) {
  if (store.selectedProperty?.unit) store.selectedProperty.unit.lot_number = lot;
}
const prospectionScope = useProspectionScopeStore();
const collectiveProspection = computed(() =>
  dashboardStore.activeMainMode === 'prospection' &&
  !!prospectionScope.filters && prospectionScope.filters.scope !== 'me'
);

const showUnitDialog = ref(false);
const showReminderDialog = ref(false);
const editingUnit = ref<any | null>(null);
const dvfUnitDraft = ref<{ parentId: number; sale: DvfUnitDraft }>();
const savingUnit = ref(false);
const unitDvfRevision = ref(0);

watch(showUnitDialog, opened => {
  if (!opened) dvfUnitDraft.value = undefined;
});

function openDvfUnitDialog(sale: DvfUnitDraft) {
  const property = store.selectedProperty;
  const parentId = Number(property?.id);
  if (!parentId || property?.property_type !== 'immeuble' || Number(property.unit_id) > 0) return;
  editingUnit.value = null;
  dvfUnitDraft.value = { parentId, sale };
  showUnitDialog.value = true;
}

async function openLinkedUnit(property: { id: number; unit_id: number }) {
  if (hasPropertyChanged()) {
    ElMessage.warning('Enregistrez les modifications de l’immeuble avant d’ouvrir l’unité.');
    return;
  }
  await store.selectProperty(property);
  if (Number(store.selectedProperty?.id) === property.id) {
    propertySnapshot.value = serializeProperty(store.selectedProperty);
  }
}

const activeTab = ref('characteristics');
watch([() => store.isDialogVisible, () => store.initialDialogTab], ([visible, tab]) => {
  if (visible && tab) activeTab.value = tab;
});

const isEditing = computed<boolean>(() => Number(store.selectedProperty?.id ?? 0) > 0);

const saveInProgress = ref(false);
const saveFailed = ref(false);
const propertySnapshot = ref<string | null>(null);
const prospectionTarget = computed(() => getPersonalPropertyTarget(store.selectedProperty));

const remindersStore = useRemindersStore();

const savingReminder = ref(false);

const handleSaveReminder = async (form: any) => {
  if (!store.selectedProperty?.id) {
    ElMessage.error('La propriété doit être sauvegardée');
    return;
  }

  savingReminder.value = true;

  try {
    await remindersStore.addReminder({
      ...form,
      property_id: store.selectedProperty.id,
      completed: form.status === 'completed',
    });

    ElMessage.success('Rappel créé avec succès');

    showReminderDialog.value = false;
  } catch (error) {
    console.error(error);

    ElMessage.error('Erreur lors de la création du rappel');
  } finally {
    savingReminder.value = false;
  }
};

const serializeProperty = (prop: any): string => {
  if (!prop) return '';

  const copy: any = { ...prop };

  delete copy.comment_rappel;
  delete copy.unit;
  delete copy.created_at;
  delete copy.updated_at;
  delete copy.update_by;
  delete copy.created_by;

  Object.keys(copy).forEach((key) => {
    if (copy[key] === undefined) copy[key] = null;
    if (copy[key] === '') copy[key] = null;

    if (copy[key] === true) copy[key] = 1;
    if (copy[key] === false) copy[key] = 0;
  });

  copy.id = Number(copy.id ?? 0);
  copy.unit_id = Number(copy.unit_id ?? 0) > 0 ? Number(copy.unit_id) : null;
  copy.row_type = copy.row_type || (copy.unit_id ? 'unit' : 'address');

  return JSON.stringify(copy);
};

watch(
  [() => store.isDialogVisible, () => store.selectedProperty],
  async ([isVisible, selected]) => {
    if (!isVisible || !selected) return;
    if (propertySnapshot.value) return;

    await nextTick();

    if (store.isDialogVisible && store.selectedProperty && !propertySnapshot.value) {
      propertySnapshot.value = serializeProperty(store.selectedProperty);
      console.log('SNAPSHOT PROPERTY =', propertySnapshot.value);
    }
  },
  { immediate: true }
);

watch(
  () => store.isDialogVisible,
  (isVisible) => {
    if (!isVisible) {
      propertySnapshot.value = null;
      editingUnit.value = null;
      showUnitDialog.value = false;
      showReminderDialog.value = false;
    }
  }
);

const propertyType = computed<string>(() => (store.selectedProperty as any)?.property_type ?? '');

const isTypeUndefined = computed<boolean>(
  () => !propertyType.value || propertyType.value === 'inconnu'
);

watch(isTypeUndefined, (isUndefined) => {
  if (isUndefined) {
    activeTab.value = 'characteristics';
  }
});

const dialogTitle = computed<string>(() => {
  if (!store.selectedProperty) return 'Nouvelle propriété';

  const codePostal = store.selectedProperty.code_postal || '';
  const city =
    (dashboardStore.selectedCity as any)?.city ||
    store.selectedProperty.nom_commune ||
    store.selectedProperty.city ||
    '';
  const numero = store.selectedProperty.numero || '';
  const rep = store.selectedProperty.rep || '';
  const voie = store.selectedProperty.nom_voie || '';

  return `${numero}${rep} ${voie}, ${codePostal} ${city}`;
});

// const propertyAddress = computed(() =>
//   `${store.selectedProperty?.numero || ''} ${
//     store.selectedProperty?.nom_voie || ''
//   }`.trim()
// );

const closeDialog = async (done?: () => void): Promise<void> => {
  if (saveInProgress.value) return;

  await handleSaveProperty();
  if (saveFailed.value) return;

  done?.();
  store.setDialogVisible(false);

  await nextTick();

  store.selectProperty(null);
};

const openUnitDialog = () => {
  editingUnit.value = null;
  showUnitDialog.value = true;
};

const openEditUnitDialog = () => {
  if (!store.selectedProperty) return;

  const prop = store.selectedProperty as any;

  editingUnit.value = {
    ...(prop.unit ?? {}),
    id: prop.unit?.id ?? store.selectedProperty.unit_id ?? null,
    unit_type: prop.unit?.unit_type ?? store.selectedProperty.property_type ?? 'appartement',
    unit_label: prop.unit?.unit_label ?? store.selectedProperty.unit_label ?? '',
    apart_number: prop.unit?.apart_number ?? store.selectedProperty.apart_number ?? null,
    floor_number: prop.unit?.floor_number ?? store.selectedProperty.floor_number ?? null,
    staircase: prop.unit?.staircase ?? prop.staircase ?? '',
    building: prop.unit?.building ?? prop.building ?? '',
    lot_number: (prop.lot_number !== undefined ? prop.lot_number : prop.unit?.lot_number) ?? '',
  };

  showUnitDialog.value = true;
};

const openReminderDialog = async () => {
  if (!store.selectedProperty?.id_fantoir_long) return;

  const savedProperty = await handleSaveProperty();

  if (savedProperty?.id || Number(store.selectedProperty?.id) > 0) {
    showReminderDialog.value = true;
  }
};

const hasNewPropertyMeaningfulData = (property: any): boolean => {
  const propertyTypeVal = (property.property_type || '').trim().toLowerCase();

  return Boolean(
    (propertyTypeVal &&
      propertyTypeVal !== 'inconnu' &&
      propertyTypeVal !== 'address') ||
    property.owner ||
    property.email ||
    property.phone ||
    Number(property.price ?? 0) > 0 ||
    Number(property.surface ?? 0) > 0 ||
    Number(property.area ?? 0) > 0 ||
    property.comment ||
    property.date_rappel
  );
};

const propertyHasChanges = computed(() => !!store.selectedProperty && !!propertySnapshot.value
  && serializeProperty(store.selectedProperty) !== propertySnapshot.value);
const hasPropertyChanged = () => propertyHasChanges.value;

const handleSaveProperty = async (): Promise<any> => {
  if (saveInProgress.value) {
    console.warn('Sauvegarde déjà en cours, ignorée');
    return store.selectedProperty;
  }

  if (!store.selectedProperty) return null;

  saveInProgress.value = true;
  saveFailed.value = false;

  try {
    if (isEditing.value && !hasPropertyChanged()) {
      console.log('Aucune modification détectée, sauvegarde ignorée');
      return store.selectedProperty;
    }

    const filteredProperty = { ...store.selectedProperty } as any;
    delete filteredProperty.comment_rappel;

    filteredProperty.id_fantoir_long = String(store.selectedProperty.id_fantoir_long || '');

    filteredProperty.row_type =
      filteredProperty.row_type || (Number(filteredProperty.unit_id ?? 0) > 0 ? 'unit' : 'address');

    filteredProperty.unit_id =
      Number(filteredProperty.unit_id ?? 0) > 0 ? Number(filteredProperty.unit_id) : null;

    if (!isEditing.value && !hasNewPropertyMeaningfulData(filteredProperty)) {
      console.log('Nouvelle fiche vide, création ignorée');
      return null;
    }

    console.log('saveProperty payload avant envoi', filteredProperty);

    const saved = await store.saveProperty(filteredProperty);

    if (saved && dashboardStore.isDataLoaded) {
      dashboardStore.updateAddress(saved);
    }

    if (saved) {
      store.selectedProperty = {
        ...store.selectedProperty,
        ...saved,
      };

      await nextTick();

      propertySnapshot.value = serializeProperty(store.selectedProperty);
      if (filteredProperty.unit_id && filteredProperty.lot_number !== undefined) {
        unitDvfRevision.value++;
        refreshUnitDvf();
      }
      ElMessage.success('Propriété sauvegardée');
    }

    return saved;
  } catch (error: any) {
    saveFailed.value = true;
    console.error('Error saving property:', error);
    ElMessage.error(
      error?.response?.data?.message || error?.message || 'Erreur lors de la sauvegarde'
    );
    return null;
  } finally {
    saveInProgress.value = false;
  }
};

const buildUnitPayload = (payload: any, rootProperty: any, unitId?: number) => {
  return {
    id: unitId ?? undefined,

    property_id: rootProperty.id,

    id_fantoir_long: rootProperty.id_fantoir_long,
    id_fantoir: rootProperty.id_fantoir,
    code_insee: rootProperty.code_insee,
    code_postal: rootProperty.code_postal,
    nom_voie: rootProperty.nom_voie,
    numero: rootProperty.numero,
    rep: rootProperty.rep,
    city: rootProperty.city || rootProperty.nom_commune || '',

    unit_type: payload.unit_type,
    unit_label: payload.unit_label,
    apart_number: payload.apart_number ?? null,
    floor_number: payload.floor_number ?? null,
    staircase: payload.staircase || null,
    building: payload.building || null,
    lot_number: payload.lot_number || null,
  };
};

const createUnit = async (payload: any) => {
  if (!store.selectedProperty) return;

  let rootProperty = store.selectedProperty;

  if (!rootProperty.id || Number(rootProperty.id) === 0) {
    const propertyToCreate = {
      ...rootProperty,

      city: rootProperty.city || rootProperty.nom_commune || '',
    };

    const createdRoot = await store.saveProperty(propertyToCreate);
    rootProperty = createdRoot as any;
    await store.selectProperty(createdRoot as any);
  }
  const savedUnit = await UnitService.save(buildUnitPayload(payload, rootProperty));

  ElMessage.success('Unité créée avec sa property');

  if (dashboardStore.selectedCodeIdFantoir) {
    dashboardStore.lastSearchParams = null;
    await dashboardStore.querySearchAddress();
  }
  void dashboardStore.refreshProspectionProgress();

  return savedUnit;
};

const updateUnit = async (payload: any) => {
  if (!store.selectedProperty) return;

  const prop = store.selectedProperty as any;
  const unitId =
    Number(editingUnit.value?.id ?? 0) ||
    Number(prop.unit?.id ?? 0) ||
    Number(store.selectedProperty.unit_id ?? 0);

  if (!unitId) {
    throw new Error("Impossible de retrouver l'identifiant de l'unité");
  }

  const savedUnit = await UnitService.save(
    buildUnitPayload(payload, store.selectedProperty, unitId)
  );

  (store.selectedProperty as any) = {
    ...store.selectedProperty,
    ...savedUnit.property,
    lot_number: undefined,
    row_type: 'unit',
    unit_id: savedUnit.unit.id ?? unitId,
    unit: savedUnit.unit,
  };

  if (dashboardStore.isDataLoaded) {
    dashboardStore.updateAddress(store.selectedProperty as any);
  }

  propertySnapshot.value = serializeProperty(store.selectedProperty);

  ElMessage.success('Unité modifiée');
  unitDvfRevision.value++;
  refreshUnitDvf();

  return savedUnit;
};

const handleSaveUnit = async (payload: any) => {
  const draft = dvfUnitDraft.value;
  if (savingUnit.value) return;
  savingUnit.value = true;
  try {
    if (draft) {
      const parent = store.selectedProperty;
      if (!parent || Number(parent.id) !== draft.parentId) {
        throw new Error('L’immeuble sélectionné a changé. Rouvrez la vente depuis son historique.');
      }
      await UnitService.save({
        ...buildUnitPayload(payload, parent),
        dvf_sale_key: draft.sale.key,
        surface: payload.surface,
        rooms: payload.rooms,
      });
      unitDvfRevision.value++;
      refreshUnitDvf();
      void dashboardStore.refreshProspectionProgress();
      ElMessage.success('Unité créée et vente DVF rattachée.');
    } else if (editingUnit.value?.id || store.selectedProperty?.unit_id) {
      await updateUnit(payload);
    } else {
      await createUnit(payload);
    }

    showUnitDialog.value = false;
    editingUnit.value = null;
  } catch (error: any) {
    console.error('Erreur sauvegarde unit:', error);
    console.error('Réponse backend unit:', error?.response?.data);

    ElMessage.error(
      error?.response?.data?.message || error?.message || "Impossible de sauvegarder l'unité"
    );
    if (draft && error?.response?.status === 409) unitDvfRevision.value++;
  } finally {
    savingUnit.value = false;
  }
};

const toggleFavorite = async () => {
  if (!store.selectedProperty) return;

  try {
    const favorite = await store.setFavorite(store.selectedProperty);

    ElMessage({
      message: favorite
        ? 'Propriété ajoutée aux favoris'
        : 'Propriété retirée des favoris',
      type: favorite ? 'success' : 'info',
      duration: 2000,
    });
  } catch (error) {
    ElMessage({
      message: 'Impossible de modifier le favori.',
      type: 'error',
      duration: 3000,
    });
  }
};

function handleFieldEnter(event: KeyboardEvent) {
  const field = event.target;
  if (event.defaultPrevented || event.isComposing || !(field instanceof HTMLInputElement)) return;
  if (!['text', 'number', 'tel', 'email'].includes(field.type)) return;
  if (activeTab.value === 'automatic-estimate' || field.closest(
    '.prospection-section, .el-select, .el-autocomplete, .el-date-editor, [role="combobox"]'
  )) return;
  event.preventDefault();
  void closeDialog();
}
</script>

<style scoped>
.property-form {
  min-height: 100%;
  background: var(--ion-background-color-secondary);
}

:deep(.el-tabs__header) {
  margin: 0;
  padding-inline: clamp(12px, 3vw, 24px);
  background: var(--ion-background-color);
  border-bottom: 1px solid var(--ion-card-border-color);
}

:deep(.el-tabs__content) {
  padding: clamp(12px, 3vw, 24px);
}

:deep(.el-tab-pane) {
  display: flex;
  flex-direction: column;
  gap: var(--ion-space-4);
}

:deep(.el-tabs__item) {
  padding-inline: 14px;
  height: 44px;
  font-size: 13px;
  color: var(--ion-text-color-secondary);
}

:deep(.el-tabs__item.is-active) {
  color: var(--ion-text-color-link);
  font-weight: var(--ion-font-semibold);
}

:deep(.el-tabs__active-bar) {
  background: var(--ion-text-color-link);
}

.header-container {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 16px clamp(12px, 3vw, 24px) 8px;
}

.header-container .el-button {
  width: 40px;
  height: 40px;
}

.header-container [aria-pressed="true"] {
  color: var(--ion-text-color-link);
}

.property-heading {
  text-align: center;
  overflow-wrap: anywhere;
}

.title-header {
  margin: 0;
  color: var(--ion-text-color);
  font-size: var(--ion-text-lg);
  line-height: 1.3;
  font-weight: var(--ion-font-semibold);
}

.property-heading p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--ion-text-color-secondary);
}
</style>

<style>
.el-drawer.property-drawer {
  --el-drawer-padding-primary: 0;
  background: var(--ion-background-color);
}

.property-drawer .el-drawer__header {
  margin: 0;
}
</style>
