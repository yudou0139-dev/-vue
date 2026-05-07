<template>
  <view class="container">
    <view class="edit-box">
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

      <button class="submit-btn" @click="saveProfile">保存修改</button>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';

const BASE_URL = 'http://10.0.2.2:8000';
const currentUserId = ref('');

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

onLoad(() => {
  const userInfo = uni.getStorageSync('userInfo');
  if (userInfo) {
    currentUserId.value = userInfo.user_id;
    // 从缓存中读取现有的资料，并回显到输入框和标签上
    const savedProfile = uni.getStorageSync('userProfile_' + userInfo.user_id);
    if (savedProfile) {
      formData.height = savedProfile.height || '';
      formData.weight = savedProfile.weight || '';
      formData.style_preference = savedProfile.style_preference || '';
    }
  }
});

const selectStyle = (val) => {
  formData.style_preference = val;
};

const saveProfile = () => {
  if (!formData.height || !formData.weight || !formData.style_preference) {
    uni.showToast({ title: '请填写完整信息哦', icon: 'none' });
    return;
  }

  uni.showLoading({ title: '保存中...' });

  uni.request({
    url: `${BASE_URL}/api/users/profile/update/`,
    method: 'POST',
    data: {
      user_id: currentUserId.value,
      height: formData.height,
      weight: formData.weight,
      style_preference: formData.style_preference
    },
    success: (res) => {
      uni.hideLoading();
      if (res.statusCode === 200) {
        // 同步更新最新的偏好到缓存里
        uni.setStorageSync('userProfile_' + currentUserId.value, {
          height: formData.height,
          weight: formData.weight,
          style_preference: formData.style_preference
        });
        
        uni.showToast({ title: '修改成功', icon: 'success' });
        // 延迟 1 秒后返回上一页
        setTimeout(() => { uni.navigateBack(); }, 1000);
      } else {
        uni.showToast({ title: '修改失败', icon: 'none' });
      }
    },
    fail: () => {
      uni.hideLoading();
      uni.showToast({ title: '网络异常', icon: 'none' });
    }
  });
};
</script>

<style>
page { background-color: #f6f6f6; }
.container { padding: 30rpx; }
.edit-box { background-color: #fff; border-radius: 20rpx; padding: 40rpx; box-shadow: 0 10rpx 30rpx rgba(0,0,0,0.05); }

.form-group { margin-bottom: 40rpx; }
.label { font-size: 28rpx; color: #333; margin-bottom: 16rpx; display: block; font-weight: bold; }
.input-box { background-color: #f9f9f9; height: 88rpx; border-radius: 12rpx; padding: 0 30rpx; font-size: 30rpx; }

.tags-container { display: flex; flex-wrap: wrap; gap: 20rpx; }
.tag { padding: 14rpx 34rpx; background-color: #f0f0f0; color: #666; border-radius: 30rpx; font-size: 28rpx; }
.tag-active { background-color: #ff4d4f; color: #fff; font-weight: bold;}

.submit-btn { margin-top: 60rpx; background: linear-gradient(90deg, #ff6034, #ee0a24); color: #fff; border-radius: 44rpx; font-weight: bold; height: 88rpx; line-height: 88rpx;}
.submit-btn::after { border: none; }
</style>