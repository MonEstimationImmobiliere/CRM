<template>
  <main class="login-page">
    <section class="login-panel" aria-labelledby="login-title">
      <div class="brand">
        <img :src="houseMark" width="56" height="56" alt="" />
        <span>Mon estimation<br />immobilière.fr</span>
      </div>

      <div class="login-content">
        <h1 id="login-title">Espace agence</h1>
        <p class="intro">Connectez-vous avec votre adresse professionnelle.</p>

        <form @submit.prevent="login">
          <div class="field">
            <label for="login-email">Adresse e-mail</label>
            <input id="login-email" v-model.trim="email" name="email" type="email"
              autocomplete="username" placeholder="nom@agence.fr" :spellcheck="false" required />
          </div>
          <div class="field">
            <label for="login-password">Mot de passe</label>
            <div class="password-field">
              <input id="login-password" v-model="password" name="password"
                :type="showPassword ? 'text' : 'password'" autocomplete="current-password"
                enterkeyhint="done" minlength="3" required />
              <button type="button" class="password-toggle"
                :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                @click="showPassword = !showPassword">
                <component :is="showPassword ? Hide : View" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p v-if="loginError" class="login-error" role="alert">{{ loginError }}</p>
          <button type="submit" class="submit-button" :disabled="loading">
            {{ loading ? 'Connexion en cours…' : 'Se connecter' }}
            <Right aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
    <div class="architecture" aria-hidden="true">
      <img :src="facade" alt="" width="1024" height="1280" />
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Hide, Right, View } from '@element-plus/icons-vue';
import { isAxiosError } from 'axios';
import { userStore } from '@/stores/user';
import houseMark from '@/assets/minimalist-original-icon-house-curvy.svg';
import facade from '@/assets/login-facade.jpg';

const user = userStore();
const router = useRouter();
const email = ref('');
const password = ref('');
const showPassword = ref(false);
const loading = ref(false);
const loginError = ref('');

async function login() {
  if (loading.value) return;
  loading.value = true;
  loginError.value = '';
  try {
    await user.login(email.value, password.value);
  } catch (error) {
    loginError.value = isAxiosError(error) && [401, 403, 422].includes(error.response?.status ?? 0)
      ? 'Adresse e-mail ou mot de passe incorrect.'
      : 'Connexion indisponible. Réessayez dans un instant.';
    loading.value = false;
    return;
  }
  try {
    await router.push('/');
  } catch {
    window.location.assign(router.resolve('/').href);
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-page {
  --ink: #19382e;
  --paper: #f9f8f3;
  display: grid;
  grid-template-columns: minmax(390px, .87fr) minmax(0, 1fr);
  min-height: 100vh;
  min-height: 100svh;
  padding: clamp(12px, 1.5vw, 26px);
  background: var(--paper);
  color: var(--ink);
  font-family: var(--el-font-family, Arial, sans-serif);
}

.login-panel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: clamp(16px, 2.4vw, 44px) clamp(24px, 4vw, 72px);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font: 600 19px/1.05 Georgia, serif;
  letter-spacing: -.025em;
}

.brand img { object-fit: contain; }

.login-content {
  width: min(100%, 394px);
  margin: auto;
  padding-block: 56px 100px;
}

h1 {
  font: 400 clamp(46px, 4.2vw, 76px)/1.07 Georgia, serif;
  letter-spacing: -.04em;
}

.intro {
  margin: 14px 0 34px;
  color: #536159;
  font-size: 15px;
  line-height: 1.55;
}

.field + .field { margin-top: 21px; }

label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
}

input {
  width: 100%;
  height: 50px;
  padding-inline: 14px;
  border: 1px solid #aeb8af;
  border-radius: 5px;
  background: #fffefa;
  color: var(--ink);
  font: inherit;
  font-size: 16px;
}

input::placeholder { color: #6b756d; }
.login-page :focus-visible { outline: 2px solid #277156; outline-offset: 3px; }

.password-field { position: relative; }
.password-field input { padding-right: 52px; }
.password-toggle {
  position: absolute;
  inset: 3px 4px 3px auto;
  display: grid;
  place-items: center;
  width: 44px;
  border: 0;
  background: transparent;
  color: #526459;
  cursor: pointer;
}

button svg { width: 20px; height: 20px; }

.submit-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 50px;
  margin-top: 28px;
  padding: 12px 18px;
  border: 0;
  border-radius: 5px;
  background: var(--ink);
  color: white;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.submit-button:hover { background: #244e40; }
.submit-button:disabled { opacity: .75; cursor: wait; }
.login-error { margin-top: 16px; color: #943c31; font-size: 14px; }

.architecture { position: relative; min-height: 500px; }
.architecture img {
  position: absolute;
  height: 100%;
  width: 100%;
  object-fit: cover;
  object-position: 55% 52%;
}

@media (max-width: 760px) {
  .login-page { display: flex; flex-direction: column; padding: 12px; }
  .login-panel { padding: 14px 12px 0; }
  .brand { font-size: 17px; }
  .brand img { width: 46px; height: 46px; }
  .login-content { padding-block: 46px 38px; }
  .intro { margin-bottom: 26px; }
  .architecture { flex: 1; min-height: clamp(150px, 24vh, 270px); }
  .architecture img { object-position: 50% 40%; }
}
</style>
