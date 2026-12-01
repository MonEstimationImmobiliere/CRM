<script setup lang="ts">
import { reactive, ref } from 'vue';
// import { appTitle } from '@/appConfig';
import { userStore } from '@/stores/user';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { User, Lock, View, Hide } from '@element-plus/icons-vue';
import type { ComponentPublicInstance } from 'vue';
import type { FormInstance } from 'element-plus';

interface LoginForm {
  username: string;
  password: string;
  remember: boolean;
  showPassword: boolean;
}

//  username: 'henry@test.com',
//   password: 'bite',
const refForm = ref<ComponentPublicInstance<FormInstance> | null>(null);
const form = reactive<LoginForm>({
  username: 'henry@test.com',
  password: 'bite',
  showPassword: false,
  remember: true,
});
const loading = reactive({
  login: false,
});
const router = useRouter();
const user = userStore();
const loginError = ref('');

// Regex pour valider les emails
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validation de l'email
function validateEmail(email: string): boolean {
  return emailRegex.test(email);
}

// Validation du mot de passe
function validatePassword(password: string): boolean {
  return password.length >= 3;
}

function login() {
  if (!refForm.value) return;
  refForm.value.validate(async (valid) => {
    if (!valid) return;
    loading.login = true;
    loginError.value = '';

    // Validation supplémentaire
    if (!validateEmail(form.username)) {
      ElMessage.error('Veuillez entrer un email valide.');
      loading.login = false;
      return;
    }

    if (!validatePassword(form.password)) {
      ElMessage.error('Le mot de passe doit contenir au moins 3 caractères.');
      loading.login = false;
      return;
    }

    try {
      interface LoginResponse {
        status: number;
        data: any;
      }

      const response = (await user.login(form.username, form.password)) as LoginResponse;

      if (response.status === 200) {
        ElMessage.success('Connexion réussie');
        loading.login = false;

        try {
          await router.push('/');
        } catch (err) {
          window.location.href = window.location.origin + '/';
        }
      }
    } catch (error) {
      loginError.value = 'Email ou mot de passe incorrect.';
      ElMessage.error(loginError.value);
      loading.login = false;
    }
  });
}
</script>

<template>
  <main class="main">
    <section class="login-wrapper">
      <h1 class="title">Mon estimation immobilière.fr</h1>
      <h2 class="subtitle">Connexion</h2>
      <el-form ref="refForm" label-position="top" @submit.prevent="login" :model="form" class="login-form shadow" size="large">
        <el-form-item prop="username" label="Adresse e-mail" :rules="[{ required: true, message: 'Saisissez votre adresse e-mail.' }]">
          <el-input v-model="form.username" autocomplete="username" inputmode="email" autocapitalize="none">
            <template #prefix>
              <el-icon size="1.1rem">
                <User />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item prop="password" label="Mot de passe" :rules="[{ required: true, message: 'Saisissez votre mot de passe.' }]">
          <el-input v-model="form.password" autocomplete="current-password" :type="form.showPassword ? 'text' : 'password'">
            <template #prefix>
              <el-icon size="1.1rem">
                <Lock />
              </el-icon>
            </template>
            <template #suffix>
              <button
                type="button"
                class="password-toggle"
                :aria-label="form.showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                @click="form.showPassword = !form.showPassword"
              >
                <el-icon aria-hidden="true"><component :is="form.showPassword ? Hide : View" /></el-icon>
              </button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item prop="remember" style="margin-bottom: 0.5rem">
          <el-checkbox v-model="form.remember" label="Se souvenir de moi" />
        </el-form-item>
        <ElButton
          type="primary"
          style="width: 100%"
          size="large"
          :loading="loading.login"
          native-type="submit"
          >Se connecter
        </ElButton>
        <div v-if="loginError" class="error-message" role="alert">{{ loginError }}</div>
      </el-form>
    </section>
  </main>
</template>
<style scoped lang="postcss">
.main {
  background-image: linear-gradient(-170deg, #44cee9, #2b74c1);
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  padding-block: 24px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;

  & .login-wrapper {
    padding: 0 1rem;

    & .title {
      color: var(--white);
      text-align: center;
      margin-bottom: 1rem;
    }

    & .login-form {
      background-color: var(--white);
      padding: 2rem 1.5rem;
      width: min(360px, 90vw);
      border-radius: 0.5rem;

      & .wrapper-remember {
        margin-bottom: 1rem;
      }
    }
  }
}

.password-toggle {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  background: transparent;
  color: var(--el-text-color-regular);
  cursor: pointer;
}

.error-message {
  color: var(--el-color-danger);
  margin-top: 0.5rem;
  font-size: 0.875rem;
  text-align: center;
}

.subtitle {
  color: var(--white);
  text-align: center;
  margin-bottom: 1rem;
  font-size: 1.6rem;
}
</style>
