<template>
  <view class="container">
    <!-- 1. 收货地址模块 -->
    <view class="address-box">
      <!-- +++ 修改点 1：给这里加上了 @click 事件和向右的箭头 +++ -->
      <view v-if="currentAddress" class="address-info" @click="goToAddressList">
        <text class="location-icon">📍</text>
        <view class="info-content">
          <text class="user-detail">{{ currentAddress.receiver_name }} {{ currentAddress.phone_number }}</text>
          <text class="address-detail">{{ currentAddress.province }}{{ currentAddress.city }}{{ currentAddress.district }}{{ currentAddress.detail_address }}</text>
        </view>
        <!-- 右侧箭头提示可点击 -->
        <text class="arrow-right">></text>
      </view>
      
      <!-- 如果没有地址，显示“新增地址”按钮（带点击跳转事件） -->
      <view v-else class="address-empty" @click="goToAddAddress">
        <view class="add-btn">
          <text class="add-icon">+</text>
          <text class="add-text">新增收货地址</text>
        </view>
      </view>
    </view>

    <!-- 2. 商品清单模块 -->
    <view class="goods-box">
      <text class="box-title">商品清单</text>
      <view class="goods-item" v-for="(item, index) in checkoutItems" :key="index">
        <image class="goods-img" :src="formatImageUrl(item.image)" mode="aspectFill"></image>
        <view class="goods-info">
          <text class="goods-name">{{ item.name }}</text>
          <text class="goods-sku">颜色: {{ item.selected_color }} | 尺码: {{ item.selected_size }}</text>
          <view class="price-row">
            <text class="goods-price">￥{{ item.price }}</text>
            <text class="goods-num">x1</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部占位 -->
    <view class="safe-bottom"></view>

    <!-- 3. 底部提交订单栏 -->
    <view class="bottom-bar">
      <view class="total-box">
        <text class="total-label">合计：</text>
        <text class="total-price">￥{{ totalAmount }}</text>
      </view>
      <button class="submit-btn" :class="{ 'btn-disabled': !currentAddress }" @click="submitOrder">提交订单</button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';

const BASE_URL = 'http://10.0.2.2:8000';
const checkoutItems = ref([]);
const currentAddress = ref(null);

// 计算总价
const totalAmount = computed(() => {
  let total = 0;
  checkoutItems.value.forEach(item => {
    // 补上乘以 quantity
    total += parseFloat(item.price) * (item.quantity || 1); 
  });
  return total.toFixed(2);
});

// +++ 修改点 2：在生命周期里优先读取手动选中的地址 +++
onShow(() => {
  const items = uni.getStorageSync('checkoutItems');
  if (items) checkoutItems.value = items;
  
  const selected = uni.getStorageSync('selectedAddress');
  if (selected) {
    currentAddress.value = selected; // 如果刚才在列表页选了新地址，就用新的
  } else {
    fetchAddress(); // 否则去后端拉取默认地址
  }
});

const fetchAddress = () => {
  const userInfo = uni.getStorageSync('userInfo');
  uni.request({
    url: `${BASE_URL}/api/address/?user_id=${userInfo.user_id}`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
		  if (res.data.length > 0) {
			currentAddress.value = res.data[0]; 
		  } else {
			// +++ 补上这句极其关键的清空逻辑 +++
			// 如果后端查不到任何地址，必须强制把当前地址置空，否则依然点不动！
			currentAddress.value = null; 
		  }
		}
    }
  });
};

const formatImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return BASE_URL + path;
};

const goToAddAddress = () => {
  uni.navigateTo({ url: '/pages/address/address' });
};

// +++ 修改点 3：新增跳转到地址列表的方法 +++
const goToAddressList = () => {
  uni.navigateTo({ url: '/pages/address/address-list' });
};

// ==========================================
// 先创单，再弹收银台 
// ==========================================
const submitOrder = () => {
  if (!currentAddress.value) {
    uni.showToast({ title: '请先添加地址', icon: 'none' });
    return;
  }
  const userInfo = uni.getStorageSync('userInfo');
  const orderItems = checkoutItems.value.map(item => ({
      product_id: item.id,
      price: item.price,
      // 动态获取数量，如果没有传默认是 1
      quantity: item.quantity || 1, 
      selected_color: item.selected_color,
      selected_size: item.selected_size
    }));

  uni.showLoading({ title: '订单生成中...', mask: true });

  // 第一步：先静默向后端发请求，创建一条【待支付】的订单
  uni.request({
    url: `${BASE_URL}/api/orders/`,
    method: 'POST',
    data: {
      user_id: userInfo.user_id,
      address_id: currentAddress.value.id,
      total_amount: totalAmount.value,
      items: orderItems
    },
    success: (res) => {
      uni.hideLoading();
      if (res.statusCode === 200) {
        const orderSn = res.data.order_sn;
        uni.removeStorageSync('checkoutItems');
        // 第二步：订单已入库，此时再唤起收银台
        showPaymentModal(orderSn);
      } else {
        uni.showToast({ title: '创单失败，请重试', icon: 'none' });
      }
    }
  });
};

const showPaymentModal = (orderSn) => {
  uni.showModal({
    title: '模拟收银台',
    content: `需支付 ￥${totalAmount.value} 元\n订单号：${orderSn}`,
    confirmText: '确认支付',
    cancelText: '稍后支付', 
    confirmColor: '#07c160',
    success: (res) => {
      if (res.confirm) {
        executePayment(orderSn);
      } else {
        uni.showToast({ title: '已取消支付', icon: 'none' });
        setTimeout(() => {
          uni.navigateTo({ url: '/pages/order-list/order-list' });
        }, 1000);
      }
    }
  });
};

const executePayment = (orderSn) => {
  uni.showLoading({ title: '支付处理中...' });
  uni.request({
    url: `${BASE_URL}/api/pay/`,
    method: 'POST',
    data: { order_sn: orderSn },
    success: (res) => {
      uni.hideLoading();
      if (res.statusCode === 200) {
        uni.showToast({ title: '支付成功！', icon: 'success' });
        setTimeout(() => {
          uni.navigateTo({ url: '/pages/order-list/order-list' });
        }, 1500);
      }
    }
  });
};
</script>

<style>
page { background-color: #f5f5f5; }
.container { padding: 20rpx; }

/* 地址模块 */
.address-box { background-color: #fff; border-radius: 16rpx; padding: 30rpx; margin-bottom: 20rpx; }
.address-info { display: flex; align-items: center; }
.location-icon { font-size: 40rpx; margin-right: 20rpx; }
.info-content { flex: 1; }
.user-detail { font-size: 30rpx; font-weight: bold; color: #333; display: block; margin-bottom: 10rpx; }
.address-detail { font-size: 26rpx; color: #666; display: block; }
.address-empty { text-align: center; padding: 20rpx 0; }

/* +++ 修改点 4：右侧小箭头样式 +++ */
.arrow-right { font-size: 32rpx; color: #ccc; margin-left: 20rpx; font-weight: bold; }

.add-btn { display: flex; align-items: center; justify-content: center; padding: 20rpx 0; }
.add-icon { background-color: #ff4d4f; color: #fff; width: 40rpx; height: 40rpx; text-align: center; line-height: 36rpx; border-radius: 50%; margin-right: 10rpx; font-size: 36rpx; }
.add-text { font-size: 30rpx; color: #ff4d4f; font-weight: bold; }

/* 商品清单 */
.goods-box { background-color: #fff; border-radius: 16rpx; padding: 30rpx; }
.box-title { font-size: 30rpx; font-weight: bold; margin-bottom: 30rpx; display: block; }
.goods-item { display: flex; margin-bottom: 20rpx; }
.goods-img { width: 160rpx; height: 160rpx; border-radius: 12rpx; margin-right: 20rpx; background-color: #f9f9f9; }
.goods-info { flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
.goods-name { font-size: 28rpx; color: #333; font-weight: bold; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.goods-sku { font-size: 24rpx; color: #999; background-color: #f5f5f5; padding: 4rpx 10rpx; border-radius: 6rpx; display: inline-block; align-self: flex-start; margin-top: 10rpx; }
.price-row { display: flex; justify-content: space-between; align-items: baseline; margin-top: auto; }
.goods-price { font-size: 32rpx; color: #ff4d4f; font-weight: bold; }
.goods-num { font-size: 26rpx; color: #999; }

/* 底部结算栏 */
.safe-bottom { height: 140rpx; }
.bottom-bar { position: fixed; bottom: 0; left: 0; width: 100%; height: 110rpx; background-color: #fff; display: flex; align-items: center; justify-content: space-between; padding: 0 30rpx; box-shadow: 0 -4rpx 10rpx rgba(0,0,0,0.05); box-sizing: border-box; z-index: 999; }
.total-box { display: flex; align-items: baseline; }
.total-label { font-size: 28rpx; color: #333; }
.total-price { font-size: 40rpx; color: #ff4d4f; font-weight: bold; }
.submit-btn { width: 240rpx; height: 80rpx; line-height: 80rpx; text-align: center; background: linear-gradient(90deg, #ff6034, #ee0a24); color: #fff; border-radius: 40rpx; font-size: 30rpx; font-weight: bold; margin: 0; }
.btn-disabled { background: #ccc; }
button::after { border: none; }
</style>