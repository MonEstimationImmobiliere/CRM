<script setup lang="ts">
import { ElConfigProvider } from 'element-plus';
import fr from 'element-plus/es/locale/lang/fr';
</script>
<template>
  <el-config-provider :locale="fr">
    <RouterView />
  </el-config-provider>
</template>
