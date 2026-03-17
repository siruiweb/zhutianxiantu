<template>
  <div class="login-page">
    <div class="login-container">
      <h1 class="title">诸天仙途</h1>
      
      <!-- 游客进入 -->
      <div class="guest-section">
        <el-button type="primary" size="large" @click="guestEnter" :loading="loading">
          游客进入
        </el-button>
      </div>
      
      <el-divider>或</el-divider>
      
      <!-- 登录表单 -->
      <el-form :model="form" class="login-form">
        <el-form-item>
          <el-input v-model="form.username" placeholder="账号" size="large" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="form.password" type="password" placeholder="密码" size="large" />
        </el-form-item>
        <el-form-item>
          <el-button type="success" size="large" @click="handleLogin" :loading="loading" style="width: 100%">
            登录
          </el-button>
        </el-form-item>
        <el-form-item>
          <el-button size="large" @click="handleRegister" :loading="loading" style="width: 100%">
            注册
          </el-button>
        </el-form-item>
      </el-form>
      
      <el-divider />
      
      <!-- 隐私政策 -->
      <div class="privacy">
        <el-checkbox v-model="agreePrivacy" />
        <span>我已阅读并同意 <el-link type="primary" @click="showPrivacy = true">《隐私政策》</el-link></span>
      </div>
    </div>
    
    <!-- 隐私政策弹窗 -->
    <el-dialog v-model="showPrivacy" title="隐私政策" width="500px">
      <div class="privacy-content">
        <p>我们非常重视用户的隐私保护...</p>
        <p>1. 数据收集：我们会收集必要的游戏数据用于提供游戏服务...</p>
        <p>2. 数据存储：您的游戏数据将安全存储在我们的服务器上...</p>
        <p>3. 隐私保护：我们将采取严格的安全措施保护您的个人信息...</p>
      </div>
      <template #footer>
        <el-button @click="agreePrivacy = false">不同意</el-button>
        <el-button type="primary" @click="agreePrivacy = true">同意</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useMainStore } from '@/plugins/store'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const store = useMainStore()
const loading = ref(false)
const agreePrivacy = ref(false)
const showPrivacy = ref(false)

const form = reactive({
  username: '',
  password: ''
})

// API地址
const API_BASE = 'http://zhutianxiantuadmin.shengame.net/api.php'

// 游客进入
const guestEnter = async () => {
  if (!agreePrivacy.value) {
    ElMessage.warning('请先阅读并同意隐私政策')
    return
  }
  
  loading.value = true
  try {
    const res = await axios.post(`${API_BASE}/game/guestCreate`)
    if (res.data.code === 200) {
      // 保存玩家信息到本地
      localStorage.setItem('player_id', res.data.data.player_id)
      localStorage.setItem('player_nickname', res.data.data.nickname)
      localStorage.setItem('is_guest', '1')
      
      ElMessage.success('欢迎来到诸天仙途！')
      router.push('/second')
    } else {
      ElMessage.error(res.data.msg || '创建失败')
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('网络错误，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 登录
const handleLogin = async () => {
  if (!form.username || !form.password) {
    ElMessage.warning('请输入账号和密码')
    return
  }
  if (!agreePrivacy.value) {
    ElMessage.warning('请先阅读并同意隐私政策')
    return
  }
  
  loading.value = true
  try {
    const res = await axios.post(`${API_BASE}/game/login`, {
      username: form.username,
      password: form.password
    })
    if (res.data.code === 200) {
      localStorage.setItem('player_id', res.data.data.player.id)
      localStorage.setItem('player_nickname', res.data.data.player.nickname)
      localStorage.setItem('is_guest', '0')
      
      ElMessage.success('登录成功！')
      router.push('/second')
    } else {
      ElMessage.error(res.data.msg || '登录失败')
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('网络错误，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 注册
const handleRegister = async () => {
  if (!form.username || !form.password) {
    ElMessage.warning('请输入账号和密码')
    return
  }
  if (!agreePrivacy.value) {
    ElMessage.warning('请先阅读并同意隐私政策')
    return
  }
  
  loading.value = true
  try {
    const res = await axios.post(`${API_BASE}/game/register`, {
      username: form.username,
      password: form.password
    })
    if (res.data.code === 200) {
      ElMessage.success('注册成功，请登录！')
    } else {
      ElMessage.error(res.data.msg || '注册失败')
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('网络错误，请稍后重试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.title {
  text-align: center;
  color: #ffd700;
  font-size: 32px;
  margin-bottom: 30px;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
}

.guest-section {
  margin-bottom: 20px;
}

.guest-section .el-button {
  width: 100%;
  height: 50px;
  font-size: 18px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.login-form {
  margin-top: 20px;
}

.privacy {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #999;
  font-size: 12px;
}

.privacy-content {
  max-height: 400px;
  overflow-y: auto;
  line-height: 1.8;
}
</style>
