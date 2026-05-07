<template>
  <view class="login-container">
    <view class="header">
      <text class="title">{{ isLoginMode ? '欢迎回来' : '创建专属账号' }}</text>
      <text class="subtitle">{{ isLoginMode ? '登录您的品牌专属衣橱' : '加入我们，体验 AI 智能穿搭' }}</text>
    </view>

    <view class="form-box">
      <view class="input-group">
        <text class="icon"></text>
        <input class="input" v-model="formData.username" placeholder="请输入用户名" placeholder-class="placeholder-style" />
      </view>
      
      <view class="input-group" v-if="!isLoginMode">
        <text class="icon">✉️</text>
        <input class="input" v-model="formData.email" placeholder="请输入邮箱地址" placeholder-class="placeholder-style" />
      </view>

      <view class="input-group">
        <text class="icon"></text>
        <input class="input" type="password" v-model="formData.password" placeholder="请输入密码" placeholder-class="placeholder-style" />
      </view>

      <!-- ========================================== -->
      <!-- +++ 本次新增：确认密码输入框 (仅在注册模式下显示) +++ -->
      <!-- ========================================== -->
      <view class="input-group" v-if="!isLoginMode">
        <text class="icon"></text>
        <input class="input" type="password" v-model="confirmPassword" placeholder="请再次确认密码" placeholder-class="placeholder-style" />
      </view>
    </view>

    <button class="submit-btn" @click="handleSubmit">
      {{ isLoginMode ? '立即登录' : '同意协议并注册' }}
    </button>

    <view class="switch-mode">
      <text class="gray-text">{{ isLoginMode ? '还没有账号？' : '已有账号？' }}</text>
      <text class="highlight-text" @click="toggleMode">{{ isLoginMode ? '去注册' : '去登录' }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue';

const BASE_URL = 'http://10.0.2.2:8000'; // 您的 Django 后端地址

// 控制当前是登录还是注册模式
const isLoginMode = ref(true);

// 表单数据
const formData = reactive({
  username: '',
  password: '',
  email: ''
});

// ==========================================
// +++ 本次新增：独立绑定确认密码变量，这样不会被误传给后端 +++
// ==========================================
const confirmPassword = ref('');

// 切换模式
const toggleMode = () => {
  isLoginMode.value = !isLoginMode.value;
  // 切换时清空密码，保留用户名
  formData.password = ''; 
  // +++ 切换模式时，顺手把确认密码也清空 +++
  confirmPassword.value = ''; 
};

// 提交表单（核心登录/注册业务逻辑）
const handleSubmit = () => {
  // ==========================================
  // 1. 基础拦截：防呆设计（无论是登录还是注册，都必须填账号密码）
  // ==========================================
  if (!formData.username) {
    uni.showToast({ title: '账号不能为空哦', icon: 'none' });
    return; // 发现没填，立刻 return 中止函数运行，绝不给后端服务器添乱
  }
  if (!formData.password) {
    uni.showToast({ title: '密码不能为空哦', icon: 'none' });
    return;
  }

  // ==========================================
  // 2. 注册模式特有安检：“魔鬼级”严格校验
  // ==========================================
  // !isLoginMode.value 意思是：当前不是登录模式（也就是处于注册模式时）
  if (!isLoginMode.value) {
    
    // 第一关：必须填邮箱，因为后续可能需要邮箱找回密码或发通知
    if (!formData.email) {
      uni.showToast({ title: '请填写绑定的邮箱', icon: 'none' });
      return;
    }
    
    // 第二关：邮箱格式必须是对的（使用正则表达式进行格式校验）
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      uni.showToast({ title: '邮箱格式看起来不对劲', icon: 'none' });
      return;
    }
    
    // 第三关：密码强度校验（防黑客暴力撞库，限制最短长度）
    if (formData.password.length < 6) {
      uni.showToast({ title: '为了安全，密码至少需要6位', icon: 'none' });
      return;
    }

    // ==========================================
    // +++ 第四关：两次密码一致性校验 +++
    // ==========================================
    if (!confirmPassword.value) {
      uni.showToast({ title: '请输入确认密码', icon: 'none' });
      return;
    }
    if (formData.password !== confirmPassword.value) {
      uni.showToast({ title: '两次输入的密码不一致，请重新检查', icon: 'none' });
      return;
    }
  }

  // ==========================================
  // 3. 通信准备：前端校验全通过，准备向 Django 后端发送请求
  // ==========================================
  
  // 动态决定请求的地址：如果是登录模式就请求 login 接口，否则请求 register 接口
  const url = isLoginMode.value ? `${BASE_URL}/api/users/login/` : `${BASE_URL}/api/users/register/`;
  
  // 发起 uni-app 原生网络请求
  uni.request({
    url: url,
    method: 'POST', 
    data: formData, // 把前端绑定的表单数据打包发给后端 (这里只包含了 username, email, password)
    success: (res) => {
      // ==========================================
      // 4. 处理后端响应：根据 HTTP 状态码判断是否成功
      // ==========================================
      if (res.statusCode === 200 || res.statusCode === 201) {
        
        // 【场景 A：用户登录成功】
        if (isLoginMode.value) {
          uni.showToast({ title: '登录成功！', icon: 'success' });
          
          // 以后买东西、看专属 AI 推荐，全靠这个身份凭证！
          uni.setStorageSync('userInfo', res.data); 
          
          // 延迟 1 秒后，丝滑地跳转回 App 首页
          setTimeout(() => {
            uni.switchTab({ url: '/pages/index/index' });
          }, 1000);
          
        // 【场景 B：用户注册成功】
        } else {
          uni.showToast({ title: '注册成功，快去登录吧', icon: 'success' });
          // 自动帮用户把界面切换回“登录状态”
          isLoginMode.value = true;
          // 出于安全考虑，清空刚才输入的密码
          formData.password = ''; 
          // +++ 成功注册后，也要顺手把确认密码清空 +++
          confirmPassword.value = ''; 
        }

      // 【场景 C：后端业务拒绝（比如密码错了、账号已经被注册了）】
      } else {
        uni.showToast({ title: res.data.error || '操作失败，请重试', icon: 'none' });
      }
    },
    fail: (err) => {
      console.error('网络请求失败', err);
      uni.showToast({ title: '网络异常，请检查服务器', icon: 'none' });
    }
  });
};
</script>

<style>
page {
  background-color: #ffffff;
}
.login-container {
  padding: 60rpx 50rpx;
}

/* 头部样式 */
.header {
  margin-top: 80rpx;
  margin-bottom: 100rpx;
}
.title {
  font-size: 56rpx;
  font-weight: 800;
  color: #333;
  display: block;
  margin-bottom: 20rpx;
}
.subtitle {
  font-size: 28rpx;
  color: #999;
}

/* 表单样式 */
.form-box {
  margin-bottom: 80rpx;
}
.input-group {
  display: flex;
  align-items: center;
  background-color: #f8f8f8;
  height: 100rpx;
  border-radius: 50rpx;
  padding: 0 40rpx;
  margin-bottom: 40rpx;
}
.icon {
  font-size: 36rpx;
  margin-right: 20rpx;
  color: #666;
}
.input {
  flex: 1;
  font-size: 30rpx;
  color: #333;
}
.placeholder-style {
  color: #ccc;
}

/* 按钮样式 */
.submit-btn {
  background: linear-gradient(90deg, #333333, #000000);
  color: #ffffff;
  border-radius: 50rpx;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 32rpx;
  font-weight: bold;
  box-shadow: 0 10rpx 20rpx rgba(0,0,0,0.1);
}
.submit-btn::after { border: none; }

/* 底部切换提示 */
.switch-mode {
  display: flex;
  justify-content: center;
  margin-top: 50rpx;
  font-size: 28rpx;
}
.gray-text {
  color: #999;
}
.highlight-text {
  color: #ff4d4f;
  font-weight: bold;
  margin-left: 10rpx;
}
</style>