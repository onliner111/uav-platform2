<template>
  <div class="login-page">
    <div class="login-page__viewport">
      <section class="login-page__stage">
        <img class="login-page__map" src="/prototype-mirror/images/登录/u2.png" alt="" />

        <div class="login-page__panel">
          <div class="login-page__brand">
            <img class="login-page__brand-icon" src="/prototype-mirror/images/登录/u4.svg" alt="" />
            <h1>无人机低空智能巡飞巡检平台</h1>
          </div>

          <div class="login-page__tabs">
            <button
              type="button"
              class="login-page__tab"
              :class="{ 'login-page__tab--active': activeTab === 'account' }"
              @click="activeTab = 'account'"
            >
              账号登录
            </button>
            <button
              type="button"
              class="login-page__tab"
              :class="{ 'login-page__tab--active': activeTab === 'sms' }"
              @click="showSmsDisabled"
            >
              短信登录
            </button>
          </div>

          <form class="login-page__form" @submit.prevent="submitLogin">
            <label class="login-page__field">
              <input
                v-model.trim="form.username"
                type="text"
                autocomplete="username"
                spellcheck="false"
                placeholder="请输入账号"
              />
            </label>

            <label class="login-page__field">
              <input
                v-model="form.password"
                type="password"
                autocomplete="current-password"
                placeholder="请输入密码"
              />
            </label>

            <div class="login-page__captcha-row">
              <label class="login-page__field login-page__field--captcha">
                <input
                  v-model.trim="form.captcha"
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  maxlength="4"
                  placeholder="图形验证码"
                />
              </label>
              <button type="button" class="login-page__captcha" @click="refreshCaptcha">
                {{ verificationCode }}
              </button>
            </div>

            <div class="login-page__options">
              <label class="login-page__remember">
                <input v-model="rememberLogin" type="checkbox" />
                <span>记住登录状态</span>
              </label>
              <button type="button" class="login-page__forgot" @click="showForgotPassword">
                忘记密码?
              </button>
            </div>

            <p v-if="errorMessage" class="login-page__error">{{ errorMessage }}</p>

            <button class="login-page__submit" type="submit" :disabled="submitting">
              <span class="login-page__submit-check">✓</span>
              <span>{{ submitting ? '登录中...' : '登 录' }}</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../store/auth';

const router = useRouter();
const authStore = useAuthStore();

const activeTab = ref<'account' | 'sms'>('account');
const verificationCode = ref(createVerificationCode());
const errorMessage = ref('');
const submitting = ref(false);
const rememberLogin = ref(true);
const form = reactive({
  username: 'admin',
  password: '123456',
  captcha: '',
});

onMounted(() => {
  authStore.hydrate();
  if (authStore.isAuthenticated) {
    router.push('/dashboard');
  }
});

function createVerificationCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function refreshCaptcha() {
  verificationCode.value = createVerificationCode();
  form.captcha = '';
}

function showSmsDisabled() {
  activeTab.value = 'account';
  errorMessage.value = '短信登录暂未接入，当前请使用账号密码登录。';
}

function showForgotPassword() {
  errorMessage.value = '忘记密码流程尚未接入，请联系管理员重置。';
}

async function submitLogin() {
  errorMessage.value = '';

  if (!form.username || !form.password || !form.captcha) {
    errorMessage.value = '请输入完整的登录信息。';
    return;
  }

  if (form.captcha.trim().toUpperCase() !== verificationCode.value) {
    errorMessage.value = '验证码不正确，请重新输入。';
    refreshCaptcha();
    return;
  }

  try {
    submitting.value = true;
    await authStore.login({
      username: form.username,
      password: form.password,
      captcha: form.captcha.trim().toUpperCase(),
    });
    await authStore.ensureMenus();
    router.push('/dashboard');
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '登录失败，请稍后重试。';
    refreshCaptcha();
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #edf4ff;
  padding: 24px;
}

.login-page__viewport {
  min-height: calc(100vh - 48px);
  display: grid;
  place-items: center;
}

.login-page__stage {
  position: relative;
  width: 1220px;
  height: 700px;
  overflow: hidden;
}

.login-page__map {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.login-page__panel {
  position: absolute;
  top: 106px;
  left: 737px;
  width: 400px;
  min-height: 520px;
  padding: 18px 40px 34px;
  background: rgba(4, 14, 31, 0.78);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.22);
  border-radius: 4px;
}

.login-page__brand {
  display: grid;
  justify-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.login-page__brand-icon {
  width: 44px;
  height: 44px;
}

.login-page__brand h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  color: #2e7cff;
  line-height: 1.5;
}

.login-page__tabs {
  display: flex;
  gap: 28px;
  margin-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.login-page__tab {
  position: relative;
  height: 40px;
  padding: 0;
  border: 0;
  background: transparent;
  color: rgba(255, 255, 255, 0.74);
  font-size: 16px;
  cursor: pointer;
}

.login-page__tab--active {
  color: #ffffff;
}

.login-page__tab--active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: #2e7cff;
}

.login-page__form {
  display: grid;
  gap: 20px;
}

.login-page__field {
  display: flex;
  align-items: center;
  height: 50px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 4px;
  background: transparent;
}

.login-page__field input {
  width: 100%;
  height: 100%;
  padding: 0 14px;
  border: 0;
  outline: none;
  background: transparent;
  color: #f5f8ff;
  font-size: 24px;
  line-height: 24px;
}

.login-page__field input::placeholder {
  color: rgba(255, 255, 255, 0.22);
}

.login-page__captcha-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 102px;
  gap: 8px;
}

.login-page__field--captcha input {
  text-transform: uppercase;
}

.login-page__captcha {
  border: 0;
  border-radius: 4px;
  background: #2f6cff;
  color: #ffffff;
  font-family: 'Axure Handwriting', 'Segoe Script', cursive;
  font-size: 24px;
  letter-spacing: 0.08em;
  cursor: pointer;
}

.login-page__options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: -4px;
}

.login-page__remember {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.82);
  font-size: 14px;
}

.login-page__forgot {
  border: 0;
  background: transparent;
  color: #2f6cff;
  font-size: 14px;
  cursor: pointer;
}

.login-page__error {
  min-height: 20px;
  margin: -8px 0 0;
  color: #e9637c;
  font-size: 13px;
}

.login-page__submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 50px;
  border: 0;
  border-radius: 4px;
  background: linear-gradient(180deg, #3b72f4 0%, #2f64eb 100%);
  color: #ffffff;
  font-size: 24px;
  letter-spacing: 0.35em;
  cursor: pointer;
}

.login-page__submit:disabled {
  opacity: 0.74;
  cursor: progress;
}

.login-page__submit-check {
  margin-right: 8px;
  font-size: 18px;
  letter-spacing: normal;
}

@media (max-width: 1280px) {
  .login-page {
    padding: 16px;
  }

  .login-page__viewport {
    min-height: calc(100vh - 32px);
  }

  .login-page__stage {
    transform: scale(0.92);
    transform-origin: center center;
  }
}
</style>
