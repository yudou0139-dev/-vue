<template>
  <view class="container">
    <view class="address-list">
      <!-- 遍历展示所有地址 -->
      <view class="address-item" v-for="item in addressList" :key="item.id" @click="chooseAddress(item)">
        <view class="info">
          <text class="name-phone">{{ item.receiver_name }} {{ item.phone_number }}</text>
          <text class="detail">{{ item.province }}{{ item.city }}{{ item.district }}{{ item.detail_address }}</text>
        </view>
        
        <!-- 右侧操作区：包含选中状态和删除按钮 -->
        <view class="action-box">
          <!-- 选中状态提示 -->
          <text class="check-icon" v-if="selectedId === item.id">✓</text>
          
          <!-- +++ 删除按钮，使用 .stop 阻止冒泡 +++ -->
          <view class="delete-btn" @click.stop="deleteAddress(item)">
            <text class="delete-text">删除</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部新增按钮 -->
    <view class="bottom-bar">
      <button class="add-btn" @click="goToAdd"> + 新增收货地址 </button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';

const BASE_URL = 'http://10.0.2.2:8000';
const addressList = ref([]);
const selectedId = ref(null);

onShow(() => {
  fetchList();
  const selected = uni.getStorageSync('selectedAddress');
  if (selected) {
    selectedId.value = selected.id;
  }
});

const fetchList = () => {
  const userInfo = uni.getStorageSync('userInfo');
  uni.request({
    url: `${BASE_URL}/api/address/?user_id=${userInfo.user_id}`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        addressList.value = res.data;
      }
    }
  });
};

const chooseAddress = (item) => {
  uni.setStorageSync('selectedAddress', item);
  uni.navigateBack(); 
};

// +++ 核心逻辑：删除地址 +++
const deleteAddress = (item) => {
  uni.showModal({
    title: '温馨提示',
    content: '确定要删除这条收货地址吗？',
    confirmColor: '#ff4d4f',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '删除中...' });
        uni.request({
          url: `${BASE_URL}/api/address/?id=${item.id}`,
          method: 'DELETE',
          success: (delRes) => {
            uni.hideLoading();
            if (delRes.statusCode === 200) {
              uni.showToast({ title: '已删除', icon: 'success' });
              
              // 【资深开发细节】：如果删掉的正好是当前正在用的地址，必须清空缓存！
              if (selectedId.value === item.id) {
                uni.removeStorageSync('selectedAddress');
                selectedId.value = null; 
              }
              
              // 重新拉取列表刷新页面
              fetchList();
            }
          }
        });
      }
    }
  });
};

const goToAdd = () => {
  uni.navigateTo({ url: '/pages/address/address' });
};
</script>

<style>
page { background-color: #f5f5f5; }
.container { padding: 20rpx; padding-bottom: 140rpx; }

.address-item { background-color: #fff; border-radius: 16rpx; padding: 30rpx; margin-bottom: 20rpx; display: flex; align-items: center; justify-content: space-between; }
.info { flex: 1; padding-right: 20rpx; }
.name-phone { font-size: 30rpx; font-weight: bold; color: #333; display: block; margin-bottom: 10rpx; }
.detail { font-size: 26rpx; color: #666; display: block; line-height: 1.4; }

/* +++ 操作区样式 +++ */
.action-box { display: flex; align-items: center; }
.check-icon { color: #ff4d4f; font-size: 40rpx; font-weight: bold; margin-right: 30rpx; }
.delete-btn { padding: 10rpx 20rpx; background-color: #f5f5f5; border-radius: 30rpx; }
.delete-text { font-size: 24rpx; color: #999; }

.bottom-bar { position: fixed; bottom: 0; left: 0; width: 100%; padding: 20rpx 30rpx; background-color: #fff; box-shadow: 0 -4rpx 10rpx rgba(0,0,0,0.05); box-sizing: border-box; padding-bottom: calc(20rpx + env(safe-area-inset-bottom)); }
.add-btn { width: 100%; height: 80rpx; line-height: 80rpx; text-align: center; background: #ff4d4f; color: #fff; border-radius: 40rpx; font-size: 30rpx; font-weight: bold; }
.add-btn::after { border: none; }
</style>