<template>
  <section v-if="active" class="overview" aria-label="Synthèse de prospection">
    <div class="scope" role="group" aria-label="Périmètre du résumé">
      <template v-for="row in rows" :key="row.scope">
        <button v-if="rows.length > 1" type="button" :aria-pressed="active.scope === row.scope"
          :title="row.place" @click="selected = row.scope">{{ row.scope }}</button>
        <span v-else>{{ row.scope }}</span>
      </template>
    </div>
    <p class="progress" :title="active.place">
      <span class="progress-dot" :style="{ backgroundColor: prospectionColor(active.count) }" aria-hidden="true" />
      <template v-if="active.count"><strong>{{ number.format(active.count.prospected) }} sur {{ number.format(active.count.total) }}</strong>
        prospectés <span>({{ prospectionPercent(active.count) }})</span></template>
      <template v-else>Progression indisponible</template>
    </p>
    <div v-if="active.median !== undefined" class="market-price">
      <span v-if="failed || loading" role="status">{{ failed ? 'DVF indisponible' : 'Chargement DVF…' }}</span>
      <template v-else>
        <button v-if="active.details && active.median != null" class="open-price" type="button"
          :aria-label="`Détail DVF · ${active.place} · ${number.format(active.median)} euros par mètre carré`"
          aria-haspopup="dialog" @click="drawerOpen = true">
          DVF <strong>{{ number.format(active.median) }} €/m²</strong><InfoFilled aria-hidden="true" />
        </button>
        <span v-else>Référence DVF · {{ active.median == null ? '—' : number.format(active.median) + ' €/m²' }}</span>
        <small v-if="active.note">{{ active.note }}</small>
      </template>
    </div>
    <el-drawer v-model="drawerOpen" append-to-body size="min(440px, 100%)"
      :title="`Détail DVF · ${active.place}`">
      <div class="detail">
        <p class="reference">{{ active.details?.reference }}</p>
        <p v-if="period" class="period">Du {{ formatDateShort(period.from) }} au {{ formatDateShort(period.to) }}</p>
        <dl><div v-for="line in detailLines" :key="line[0]">
          <dt>{{ line[0] }}</dt><dd>{{ line[1] }}</dd>
        </div></dl>
      </div>
    </el-drawer>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { InfoFilled } from '@element-plus/icons-vue';
import { formatDateShort } from '@/helpers/intl';
import { prospectionColor, prospectionPercent, type ProspectionCount } from '@/utils/prospectionProgress';
import type { DvfTooltip } from '@/utils/dvfResidentialComparison';
import type { DvfStatistics } from '@/api/dvf-statistics.service';

interface OverviewRow {
  scope: string;
  place: string;
  count?: ProspectionCount | null;
  median?: number | null;
  details?: DvfTooltip;
  note?: string;
}
const props = defineProps<{ rows: OverviewRow[]; period?: DvfStatistics['period']; loading: boolean; failed: boolean }>();
const number = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const selected = ref('');
const drawerOpen = ref(false);
watch(() => props.rows[props.rows.length - 1]?.scope, scope => {
  selected.value = scope ?? '';
  drawerOpen.value = false;
}, { immediate: true });
const active = computed(() => props.rows.find(row => row.scope === selected.value));
const detailLines = computed(() => active.value?.details?.lines
  .filter(line => !line.startsWith('Période DVF :'))
  .map(line => line.split(' : ')) ?? []);
</script>

<style scoped>
.overview {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 22px;
  padding: 8px 2px;
  color: #233346;
  font-size: 15px;
  line-height: 1.45;
  font-variant-numeric: tabular-nums;
}
.scope { display: inline-flex; gap: 2px; padding: 2px; border-radius: 7px; background: #e9edf2; }
.scope button, .scope span {
  padding: 5px 10px;
  color: #465769;
  font: inherit;
  font-size: 14px;
}
.scope button, .open-price { border: 0; cursor: pointer; background: transparent; }
.scope button { border-radius: 5px; }
.scope button[aria-pressed='true'] { background: white; color: #173a68; box-shadow: 0 1px 3px #16253829; font-weight: 600; }
.progress-dot { display: inline-block; width: 11px; height: 11px; margin-right: 5px; border-radius: 50%; }
.progress span { color: #566575; }
.market-price { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; }
.open-price { display: inline-flex; align-items: baseline; gap: 6px; padding: 5px 0; font: inherit; color: #245594; }
.open-price:hover strong { text-decoration: underline; }
.open-price svg { width: 15px; height: 15px; align-self: center; }
small { color: #80501a; font-size: 14px; }
.detail { color: #263547; font-size: 16px; line-height: 1.5; font-variant-numeric: tabular-nums; }
.reference { font-weight: 650; font-size: 20px; }
.period { margin: 4px 0 18px; color: #526174; font-size: 14px; }
dl div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(90px, 40%); align-items: baseline; gap: 12px; padding: 12px 0; border-top: 1px solid #dce4ec; }
dd { font-weight: 600; text-align: right; }
@media (max-width: 700px) {
  .overview { gap: 4px 12px; }
  .market-price { flex-basis: 100%; }
}
</style>
