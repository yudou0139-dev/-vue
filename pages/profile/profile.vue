<template>
  <view class="container">
    <view class="user-header">
      <image class="avatar" src="https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0" mode="aspectFill"></image>
      <text class="nickname">{{ currentUser.username || '未登录' }}</text>
    </view>

    <view class="vip-box" v-if="!isVip">
      <view class="vip-title">
        <text class="title-main">解锁专属 AI 衣橱 </text>
        <text class="title-sub">完善以下信息，为您精准推荐穿搭</text>
      </view>

      <view class="form-group">
        <text class="label">身高 (cm)</text>
        <input class="input-box" type="number" v-model="formData.height" placeholder="请输入您的身高" />
      </view>

      <view class="form-group">
        <text class="label">体重 (kg)</text>
        <input class="input-box" type="number" v-model="formData.weight" placeholder="请输入您的体重" />
      </view>

      <view class="form-group">
        <text class="label">日常偏好风格</text>
        <view class="tags-container">
          <view 
            class="tag" 
            :class="{ 'tag-active': formData.style_preference === item.value }"
            v-for="(item, index) in styleOptions" 
            :key="index"
            @click="selectStyle(item.value)"
          >
            {{ item.name }}
          </view>
        </view>
      </view>

      <button class="submit-btn" @click="submitProfile">一键解锁 VIP</button>
    </view>

    <view class="vip-box vip-active" v-else>
      <text class="vip-welcome">尊贵的 VIP 会员，您好！</text>
      <text class="vip-desc">您的专属 AI 衣橱已生成，快去首页看看吧。</text>
      <button class="back-home-btn" @click="goToHome">去逛逛</button>
    </view>
	
	<button class="logout-btn" @click="handleLogout">退出登录</button>

	<view class="menu-list">
      <!-- +++ 本次新增：修改偏好入口（仅VIP可见） +++ -->
      <view class="menu-item" v-if="isVip" @click="goToEdit">
        <text class="menu-label">📝 修改偏好</text>
        <text class="arrow">></text>
      </view>
      
      <!-- 原有的订单入口 -->
      <view class="menu-item" @click="goToOrders">
        <text class="menu-label">📦 我的订单</text>
        <text class="arrow">></text>
      </view>
      
      <!-- 原有的收藏入口 -->
      <view class="menu-item" @click="goToFavorites">
        <text class="menu-label">🌟 我的收藏</text>
        <text class="arrow">></text>
      </view>
	  
	  <view class="menu-item" @click="goToChat">
	    <text class="menu-label">🎧 联系在线客服</text>
	    <text class="arrow">></text>
	  </view>
    </view>

  </view>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { onShow } from '@dcloudio/uni-app';

const BASE_URL = 'http://10.0.2.2:8000';
const isVip = ref(false);
const currentUser = ref({}); 

const formData = reactive({
  height: '',
  weight: '',
  style_preference: ''
});

const styleOptions = [
  { name: '极简风', value: 'minimalist' },
  { name: '运动风', value: 'sports' },
  { name: '商务风', value: 'business' },
  { name: '街头风', value: 'street' }
];

onShow(() => {
  const userInfo = uni.getStorageSync('userInfo');
  if (!userInfo) {
    uni.navigateTo({ url: '/pages/login/login' });
  } else {
    currentUser.value = userInfo;
    
    const vipStatus = uni.getStorageSync('isVip_' + userInfo.user_id);
    if (vipStatus) {
      isVip.value = true; 
    } else {
      isVip.value = false; 
    }
  }
});

const selectStyle = (val) => {
  formData.style_preference = val;
};

const submitProfile = () => {
  if (!formData.height || !formData.weight || !formData.style_preference) {
    uni.showToast({ title: '请填写完整信息哦', icon: 'none' });
    return;
  }

  uni.request({
    url: `${BASE_URL}/api/users/profile/update/`,
    method: 'POST',
    data: {
      user_id: currentUser.value.user_id,
      height: formData.height,
      weight: formData.weight,
      style_preference: formData.style_preference
    },
    success: (res) => {
      if (res.statusCode === 200) {
        uni.showToast({ title: 'VIP 解锁成功！', icon: 'success' });
        isVip.value = true; 
        
        // 记录 VIP 状态
        uni.setStorageSync('isVip_' + currentUser.value.user_id, true);
        // +++ 核心新增：将用户填写的资料存入本地，方便编辑页面读取回显 +++
        uni.setStorageSync('userProfile_' + currentUser.value.user_id, {
          height: formData.height,
          weight: formData.weight,
          style_preference: formData.style_preference
        });
        
      } else {
        uni.showToast({ title: '解锁失败', icon: 'none' });
      }
    },
    fail: (err) => {
      console.error('网络请求失败', err);
      uni.showToast({ title: '网络异常', icon: 'none' });
    }
  });
};

const goToHome = () => {
  uni.switchTab({ url: '/pages/index/index' });
};

// +++ 本次新增：跳转到编辑页 +++
const goToEdit = () => {
  uni.navigateTo({ url: '/pages/profile/profile-edit' });
};

const goToFavorites = () => {
  uni.navigateTo({ url: '/pages/favorites/favorites' });
};

const goToOrders = () => {
  uni.navigateTo({ url: '/pages/order-list/order-list' });
};

const handleLogout = () => {
  uni.showModal({
    title: '温馨提示',
    content: '确定要退出当前账号吗？',
    success: (res) => {
      if (res.confirm) {
        uni.removeStorageSync('userInfo');
        uni.showToast({ title: '已退出登录', icon: 'success' });
        setTimeout(() => {
          uni.reLaunch({ url: '/pages/login/login' });
        }, 800);
      }
    }
  });
};

const goToChat = () => {
  uni.navigateTo({ url: '/pages/chat/chat' });
};
</script>

<style>
/* 样式保持不变 */
page { background-color: #f6f6f6; }
.container { padding: 30rpx; }
.user-header { display: flex; align-items: center; margin-bottom: 40rpx; margin-top: 20rpx; }
.avatar { width: 120rpx; height: 120rpx; border-radius: 50%; margin-right: 30rpx; }
.nickname { font-size: 36rpx; font-weight: bold; }
.vip-box { background-color: #fff; border-radius: 20rpx; padding: 40rpx; box-shadow: 0 10rpx 30rpx rgba(0,0,0,0.05); }
.vip-title { display: flex; flex-direction: column; margin-bottom: 40rpx; }
.title-main { font-size: 36rpx; font-weight: 800; color: #d4af37; margin-bottom: 10rpx; }
.title-sub { font-size: 24rpx; color: #999; }
.form-group { margin-bottom: 30rpx; }
.label { font-size: 28rpx; color: #333; margin-bottom: 16rpx; display: block; }
.input-box { background-color: #f9f9f9; height: 80rpx; border-radius: 12rpx; padding: 0 20rpx; font-size: 28rpx; }
.tags-container { display: flex; flex-wrap: wrap; gap: 20rpx; }
.tag { padding: 12rpx 30rpx; background-color: #f0f0f0; color: #666; border-radius: 30rpx; font-size: 26rpx; }
.tag-active { background-color: #ff4d4f; color: #fff; }
.submit-btn { margin-top: 50rpx; background: linear-gradient(90deg, #e6b980, #d4af37); color: #fff; border-radius: 40rpx; font-weight: bold; }
.submit-btn::after { border: none; }
.vip-active { background: linear-gradient(135deg, #2c2c2c, #1a1a1a); color: #fff; text-align: center; padding: 60rpx 40rpx; }
.vip-welcome { font-size: 40rpx; font-weight: bold; color: #e6b980; display: block; margin-bottom: 20rpx; }
.vip-desc { font-size: 26rpx; color: #aaa; display: block; margin-bottom: 40rpx; }
.back-home-btn { background-color: #e6b980; color: #1a1a1a; border-radius: 40rpx; width: 60%; }
.logout-btn { margin-top: 60rpx; background-color: #ffffff; color: #ff4d4f; border-radius: 40rpx; font-weight: bold; box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.05); }
.logout-btn::after { border: none; }
.menu-list { background-color: #fff; border-radius: 20rpx; margin-top: 40rpx; padding: 0 30rpx; box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.03); }
.menu-item { display: flex; justify-content: space-between; align-items: center; padding: 30rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.menu-item:last-child { border-bottom: none; }
.menu-label { font-size: 30rpx; color: #333; font-weight: bold; }
.arrow { color: #ccc; font-size: 32rpx; }
</style>