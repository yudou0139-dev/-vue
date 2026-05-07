<template>
  <view class="container">
    <!-- 1. 空购物车状态 -->
    <view class="empty-cart" v-if="cartList.length === 0">
      <text class="empty-icon">🛒</text>
      <text class="empty-text">购物车空空如也，快去挑点宝贝吧~</text>
    </view>

    <!-- 2. 购物车商品列表 -->
    <view class="cart-list" v-else>
      <view class="cart-item" v-for="(item, index) in cartList" :key="item.id">
        
        <!-- 左侧：单选框 -->
        <checkbox class="checkbox" :checked="item.is_checked" @click="toggleCheck(item)" color="#ff4d4f" />

        <!-- 中间：商品图片 -->
        <image class="goods-img" :src="formatImageUrl(item.product_image)" mode="aspectFill"></image>

        <!-- 右侧：商品信息与控制区 -->
        <view class="goods-info">
          <view class="goods-top">
            <text class="goods-name">{{ item.product_name }}</text>
            <!-- 删除按钮 -->
            <text class="delete-btn" @click="deleteItem(item)">🗑️</text>
          </view>
          
          <text class="goods-sku">颜色: {{ item.selected_color || '默认' }} | 尺码: {{ item.selected_size || '默认' }}</text>

          <view class="price-qty">
            <text class="goods-price">￥{{ item.price }}</text>
            <!-- 步进器（加减数量） -->
            <view class="stepper">
              <text class="step-btn" :class="{'disabled': item.quantity <= 1}" @click="updateQuantity(item, -1)">-</text>
              <text class="step-val">{{ item.quantity }}</text>
              <text class="step-btn" @click="updateQuantity(item, 1)">+</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="safe-bottom"></view>

    <!-- 3. 底部结算控制台 -->
    <view class="bottom-bar" v-if="cartList.length > 0">
      <label class="select-all" @click="toggleAll">
        <checkbox :checked="isAllChecked" color="#ff4d4f" />
        <text class="all-text">全选</text>
      </label>
      <view class="total-box">
        <text class="total-label">合计：</text>
        <text class="total-price">￥{{ totalPrice }}</text>
        <button class="checkout-btn" :class="{'btn-disabled': checkedCount === 0}" @click="goToCheckout">
          去结算({{ checkedCount }})
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';

const BASE_URL = 'http://10.0.2.2:8000';
const cartList = ref([]);

// 每次进入购物车页面，都重新向后端拉取最新数据
onShow(() => {
  fetchCartList();
});

// 1. 获取真实购物车数据
const fetchCartList = () => {
  const userInfo = uni.getStorageSync('userInfo');
  if (!userInfo) return;

  uni.showLoading({ title: '加载中' });
  uni.request({
    url: `${BASE_URL}/api/cart/?user_id=${userInfo.user_id}`,
    method: 'GET',
    success: (res) => {
      uni.hideLoading();
      if (res.statusCode === 200) {
        cartList.value = res.data;
      }
    }
  });
};

// 2. 勾选/取消单件商品
const toggleCheck = (item) => {
  const newStatus = !item.is_checked;
  item.is_checked = newStatus; // 乐观更新，先让 UI 变样
  
  uni.request({
    url: `${BASE_URL}/api/cart/`,
    method: 'PUT',
    data: { id: item.id, is_checked: newStatus }
  });
};

// 3. 全选/反选逻辑
const isAllChecked = computed(() => {
  return cartList.value.length > 0 && cartList.value.every(item => item.is_checked);
});

const toggleAll = () => {
  const targetStatus = !isAllChecked.value;
  cartList.value.forEach(item => {
    if (item.is_checked !== targetStatus) {
      item.is_checked = targetStatus;
      uni.request({
        url: `${BASE_URL}/api/cart/`,
        method: 'PUT',
        data: { id: item.id, is_checked: targetStatus }
      });
    }
  });
};

// 4. 修改购买数量
const updateQuantity = (item, delta) => {
  const newQty = item.quantity + delta;
  if (newQty < 1) return; // 数量不能小于1
  item.quantity = newQty; 
  
  uni.request({
    url: `${BASE_URL}/api/cart/`,
    method: 'PUT',
    data: { id: item.id, quantity: newQty }
  });
};

// 5. 移出购物车
const deleteItem = (item) => {
  uni.showModal({
    title: '提示',
    content: '确定要移出购物车吗？',
    confirmColor: '#ff4d4f',
    success: (res) => {
      if (res.confirm) {
        uni.request({
          url: `${BASE_URL}/api/cart/?id=${item.id}`,
          method: 'DELETE',
          success: (res) => {
            if (res.statusCode === 200) {
              fetchCartList(); // 删完后重新拉取列表
            }
          }
        });
      }
    }
  });
};

// 6. 实时计算总价（只算勾选的）
const totalPrice = computed(() => {
  let total = 0;
  cartList.value.forEach(item => {
    if (item.is_checked) {
      total += parseFloat(item.price) * item.quantity;
    }
  });
  return total.toFixed(2);
});

const checkedCount = computed(() => {
  return cartList.value.filter(item => item.is_checked).length;
});

// 7. 去结算
const goToCheckout = () => {
  if (checkedCount.value === 0) {
    uni.showToast({ title: '请至少选择一件商品', icon: 'none' });
    return;
  }
  
  // 筛选出打钩的商品，打包带给结算页
  const selectedItems = cartList.value.filter(item => item.is_checked);
  
  // 转换成结算页能看懂的格式
  const formattedItems = selectedItems.map(item => ({
    id: item.product, 
    name: item.product_name,
    image: item.product_image,
    price: item.price,
    selected_color: item.selected_color,
    selected_size: item.selected_size,
    quantity: item.quantity // 重点：把真实数量传过去
  }));

  uni.setStorageSync('checkoutItems', formattedItems);
  uni.navigateTo({ url: '/pages/checkout/checkout' });
};

const formatImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return BASE_URL + path;
};
</script>

<style>
page { background-color: #f5f5f5; }
.container { padding: 20rpx; padding-bottom: 140rpx; }

/* 空购物车 */
.empty-cart { display: flex; flex-direction: column; align-items: center; justify-content: center; margin-top: 200rpx; }
.empty-icon { font-size: 100rpx; margin-bottom: 20rpx; opacity: 0.5; }
.empty-text { font-size: 28rpx; color: #999; }

/* 购物车商品列表 */
.cart-item { background-color: #fff; border-radius: 16rpx; padding: 30rpx; margin-bottom: 20rpx; display: flex; align-items: center; box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.02); }
.checkbox { transform: scale(0.8); margin-right: 10rpx; }
.goods-img { width: 160rpx; height: 160rpx; border-radius: 12rpx; margin-right: 20rpx; background-color: #f9f9f9; }
.goods-info { flex: 1; display: flex; flex-direction: column; justify-content: space-between; height: 160rpx; }
.goods-top { display: flex; justify-content: space-between; align-items: flex-start; }
.goods-name { font-size: 28rpx; color: #333; font-weight: bold; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; flex: 1; padding-right: 20rpx; }
.delete-btn { font-size: 32rpx; padding: 10rpx; color: #999; }
.goods-sku { font-size: 24rpx; color: #999; background-color: #f8f8f8; padding: 4rpx 10rpx; border-radius: 6rpx; align-self: flex-start; margin-top: 6rpx; }

/* 价格和数量控制器 */
.price-qty { display: flex; justify-content: space-between; align-items: center; margin-top: auto; }
.goods-price { font-size: 32rpx; color: #ff4d4f; font-weight: bold; }
.stepper { display: flex; align-items: center; border: 1rpx solid #eee; border-radius: 8rpx; }
.step-btn { width: 50rpx; height: 44rpx; line-height: 40rpx; text-align: center; font-size: 32rpx; color: #333; background-color: #f9f9f9; }
.step-val { width: 70rpx; height: 44rpx; line-height: 44rpx; text-align: center; font-size: 26rpx; border-left: 1rpx solid #eee; border-right: 1rpx solid #eee; }
.disabled { color: #ccc; }

/* 底部结算栏 */
.bottom-bar { position: fixed; bottom: var(--window-bottom); left: 0; width: 100%; height: 110rpx; background-color: #fff; display: flex; align-items: center; justify-content: space-between; padding: 0 30rpx; box-shadow: 0 -4rpx 10rpx rgba(0,0,0,0.05); box-sizing: border-box; z-index: 999; }
.select-all { display: flex; align-items: center; }
.select-all checkbox { transform: scale(0.8); }
.all-text { font-size: 28rpx; color: #333; margin-left: 10rpx; }
.total-box { display: flex; align-items: center; }
.total-label { font-size: 26rpx; color: #333; }
.total-price { font-size: 36rpx; color: #ff4d4f; font-weight: bold; margin-right: 20rpx; }
.checkout-btn { width: 200rpx; height: 76rpx; line-height: 76rpx; text-align: center; background: linear-gradient(90deg, #ff6034, #ee0a24); color: #fff; border-radius: 38rpx; font-size: 28rpx; font-weight: bold; margin: 0; }
.btn-disabled { background: #ccc; }
button::after { border: none; }
</style>