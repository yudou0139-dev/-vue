<template>
  <view class="container" v-if="product.id">
    <!-- 轮播图区域 -->
    <swiper class="image-swiper" circular indicator-dots indicator-active-color="#ff4d4f" :current="swiperCurrent" @change="onSwiperChange">
      <swiper-item>
        <image class="swiper-image" :src="formatImageUrl(product.image)" mode="aspectFill"></image>
      </swiper-item>
      <swiper-item v-for="(imgObj, index) in product.images" :key="index">
        <image class="swiper-image" :src="formatImageUrl(imgObj.image)" mode="aspectFill"></image>
      </swiper-item>
    </swiper>
    
    <!-- 商品基本信息 -->
    <view class="info-box">
      <view class="price-row">
        <text class="price-symbol">￥</text>
        <text class="price">{{ product.price }}</text>
      </view>
      <text class="title">{{ product.name }}</text>
      <text class="desc">{{ product.description }}</text>
    </view>

    <!-- 规格选择 (SKU) -->
    <view class="sku-box">
      <view class="sku-section" v-if="computedColors.length > 0">
        <text class="sku-title">颜色</text>
        <view class="sku-list">
          <view 
            class="sku-item" 
            :class="{ 'sku-active': selectedColor === color }"
            v-for="(color, index) in computedColors" 
            :key="index"
            @click="selectColor(color)"
          >
            {{ color }}
          </view>
        </view>
      </view>

      <view class="sku-section" v-if="computedSizes.length > 0">
        <text class="sku-title">尺码</text>
        <view class="sku-list">
          <view 
            class="sku-item" 
            :class="{ 'sku-active': selectedSize === size }"
            v-for="(size, index) in computedSizes" 
            :key="index"
            @click="selectSize(size)"
          >
            {{ size }}
          </view>
        </view>
      </view>
    </view>

    <!-- ========================================== -->
    <!-- +++ 本次新增：宝贝评价/买家秀模块 +++ -->
    <!-- ========================================== -->
    <view class="review-section">
      <view class="review-header">
        <text class="review-title">宝贝评价 ({{ reviewList.length }})</text>
        <text class="review-more" v-if="reviewList.length > 0">查看全部 ></text>
      </view>
      
      <view class="review-empty" v-if="reviewList.length === 0">
        暂无评价，快来成为第一个写下买家秀的人吧~
      </view>

      <view class="review-list" v-else>
        <!-- 只取前 3 条展示在详情页，保持页面清爽 -->
        <view class="review-item" v-for="(review, index) in reviewList.slice(0, 3)" :key="index">
          <view class="user-info">
            <!-- 提取用户名的首字母作为头像 -->
            <view class="avatar">{{ review.username.charAt(0).toUpperCase() }}</view>
            <view class="name-star">
              <text class="username">{{ review.username }}</text>
              <text class="stars">{{ renderStars(review.rating) }}</text>
            </view>
            <text class="time">{{ review.created_at.substring(0, 10) }}</text>
          </view>
          
          <text class="review-content">{{ review.content }}</text>
          
          <!-- 买家秀图片（如果有的话才显示） -->
          <image 
            v-if="review.image_url" 
            class="review-img" 
            :src="formatImageUrl(review.image_url)" 
            mode="aspectFill"
          ></image>
        </view>
      </view>
    </view>

    <!-- 底部占位防遮挡 -->
    <view class="safe-bottom-area"></view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="icon-group">
        <view class="icon-btn" @click="goHome">
          <text class="icon-text">🏠 首页</text>
        </view>
        <view class="icon-btn" @click="toggleFavorite">
          <text class="icon-text" :style="{ color: isFavorited ? '#ff4d4f' : '#666' }">
            {{ isFavorited ? '❤️ 已收藏' : '🤍 收藏' }}
          </text>
        </view>
      </view>
      <view class="btn-group">
        <button class="cart-btn" @click="handleAction(3)">加入购物车</button>
        <button class="buy-btn" @click="handleAction(4)">立即购买</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';

const BASE_URL = 'http://10.0.2.2:8000';
const product = ref({});
const swiperCurrent = ref(0);

const selectedColor = ref('');
const selectedSize = ref('');
const isFavorited = ref(false);

// +++ 新增：存储评价列表的变量 +++
const reviewList = ref([]);

const computedColors = computed(() => {
  if (!product.value.available_colors) return [];
  return product.value.available_colors.split(',').map(item => item.trim());
});

const computedSizes = computed(() => {
  if (!product.value.available_sizes) return [];
  return product.value.available_sizes.split(',').map(item => item.trim());
});

onShow(() => {
  const currentProduct = uni.getStorageSync('currentProduct');
  if (currentProduct) {
    product.value = currentProduct;
    if (computedColors.value.length > 0) selectedColor.value = computedColors.value[0];
    if (computedSizes.value.length > 0) selectedSize.value = computedSizes.value[0];
    swiperCurrent.value = 0;
    
    checkFavoriteStatus();
    
    // +++ 新增：进入页面时，拉取该商品的评价数据 +++
    fetchReviews(product.value.id);
  }
});

// +++ 新增：获取评价列表的方法 +++
const fetchReviews = (productId) => {
  uni.request({
    url: `${BASE_URL}/api/reviews/?product_id=${productId}`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        reviewList.value = res.data;
      }
    }
  });
};

// +++ 新增：渲染星星的辅助方法 +++
const renderStars = (rating) => {
  return '⭐'.repeat(rating);
};

const checkFavoriteStatus = () => {
  const userInfo = uni.getStorageSync('userInfo');
  if (!userInfo) {
    isFavorited.value = false;
    return;
  }
  uni.request({
    url: `${BASE_URL}/api/favorites/?user_id=${userInfo.user_id}`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        const hasFavorited = res.data.some(item => item.id === product.value.id);
        isFavorited.value = hasFavorited; 
      }
    }
  });
};

const formatImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return BASE_URL + path;
};

const goHome = () => {
  uni.switchTab({ url: '/pages/index/index' });
};

const toggleFavorite = () => {
  const userInfo = uni.getStorageSync('userInfo');
  if (!userInfo) {
    uni.showToast({ title: '请先登录', icon: 'none' });
    return;
  }
  uni.request({
    url: `${BASE_URL}/api/behavior/`,
    method: 'POST',
    data: {
      user_id: userInfo.user_id,
      product_id: product.value.id,
      action_type: 2 
    },
    success: (res) => {
      if (res.statusCode === 200) {
        isFavorited.value = !isFavorited.value; 
        uni.showToast({ 
          title: isFavorited.value ? '收藏成功，AI将增加此类推荐' : '已取消收藏', 
          icon: 'none' 
        });
      }
    }
  });
};

const selectColor = (color) => {
  selectedColor.value = color;
  if (product.value.images && product.value.images.length > 0) {
    const targetIndex = product.value.images.findIndex(img => img.color_mark === color);
    if (targetIndex !== -1) {
      swiperCurrent.value = targetIndex + 1;
    } else {
      swiperCurrent.value = 0;
    }
  }
};

const onSwiperChange = (e) => {
  swiperCurrent.value = e.detail.current;
};

const selectSize = (size) => {
  selectedSize.value = size;
};

const handleAction = (actionType) => {
  if (computedColors.value.length > 0 && !selectedColor.value) {
    uni.showToast({ title: '请先选择颜色', icon: 'none' });
    return;
  }
  if (computedSizes.value.length > 0 && !selectedSize.value) {
    uni.showToast({ title: '请先选择尺码', icon: 'none' });
    return;
  }
  recordBehavior(actionType);
};

const recordBehavior = (actionType) => {
  const userInfo = uni.getStorageSync('userInfo');
  if (!userInfo) {
    uni.showToast({ title: '请先登录', icon: 'none' });
    uni.navigateTo({ url: '/pages/login/login' });
    return;
  }

  if (actionType === 4) {
    const buyItem = {
      ...product.value,
      selected_color: selectedColor.value,
      selected_size: selectedSize.value
    };
    uni.setStorageSync('checkoutItems', [buyItem]);
    
    // uni.request({
    //   url: `${BASE_URL}/api/behavior/`,
    //   method: 'POST',
    //   data: { user_id: userInfo.user_id, product_id: product.value.id, action_type: 4 }
    // });
    
    uni.navigateTo({ url: '/pages/checkout/checkout' });
    return; 
  }

  uni.request({
    url: `${BASE_URL}/api/behavior/`,
    method: 'POST',
    data: {
      user_id: userInfo.user_id,
      product_id: product.value.id,
      action_type: actionType 
    }
  });

  if (actionType === 3) {
    uni.showLoading({ title: '正在加入...' });
    uni.request({
      url: `${BASE_URL}/api/cart/`,
      method: 'POST',
      data: {
        user_id: userInfo.user_id,
        product_id: product.value.id,
        quantity: 1, 
        selected_color: selectedColor.value,
        selected_size: selectedSize.value
      },
      success: (res) => {
        uni.hideLoading();
        if (res.statusCode === 200) {
          uni.showToast({ title: '加入购物车成功', icon: 'success' });
        } else {
          uni.showToast({ title: '加入失败', icon: 'none' });
        }
      }
    });
  }
};
</script>

<style>
page { background-color: #f5f5f5; }
.container { padding-bottom: 20rpx; }
.image-swiper { width: 100%; height: 750rpx; background-color: #fff; }
.swiper-image { width: 100%; height: 100%; }
.info-box { background-color: #fff; padding: 30rpx; margin-bottom: 20rpx; }
.price-row { color: #ff4d4f; margin-bottom: 16rpx; display: flex; align-items: baseline; }
.price-symbol { font-size: 32rpx; font-weight: bold; }
.price { font-size: 56rpx; font-weight: bold; }
.title { font-size: 34rpx; color: #333; font-weight: bold; display: block; margin-bottom: 12rpx; line-height: 1.4; }
.desc { font-size: 26rpx; color: #999; }

.sku-box { background-color: #fff; padding: 30rpx; margin-bottom: 20rpx; }
.sku-section { margin-bottom: 30rpx; }
.sku-title { font-size: 28rpx; color: #333; font-weight: bold; margin-bottom: 20rpx; display: block; }
.sku-list { display: flex; flex-wrap: wrap; gap: 20rpx; }
.sku-item { background-color: #f5f5f5; color: #333; font-size: 26rpx; padding: 12rpx 36rpx; border-radius: 8rpx; border: 2rpx solid transparent; transition: all 0.2s; }
.sku-active { background-color: #fff1f0; color: #ff4d4f; border: 2rpx solid #ff4d4f; font-weight: bold; }

/* ========================================== */
/* +++ 本次新增：买家秀模块样式 +++ */
/* ========================================== */
.review-section { background-color: #fff; margin-bottom: 20rpx; padding: 30rpx; }
.review-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30rpx; }
.review-title { font-size: 30rpx; font-weight: bold; color: #333; }
.review-more { font-size: 26rpx; color: #ff4d4f; }
.review-empty { font-size: 26rpx; color: #999; text-align: center; padding: 40rpx 0; }

.review-item { border-bottom: 1rpx solid #f5f5f5; padding-bottom: 30rpx; margin-bottom: 30rpx; }
.review-item:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }

.user-info { display: flex; align-items: center; margin-bottom: 20rpx; }
.avatar { width: 60rpx; height: 60rpx; border-radius: 50%; background: linear-gradient(135deg, #ffb347, #ff7b00); color: #fff; text-align: center; line-height: 60rpx; font-size: 28rpx; font-weight: bold; margin-right: 20rpx; }
.name-star { flex: 1; display: flex; flex-direction: column; }
.username { font-size: 26rpx; color: #333; margin-bottom: 4rpx; }
.stars { font-size: 20rpx; letter-spacing: 4rpx; }
.time { font-size: 24rpx; color: #b2b2b2; }

.review-content { font-size: 28rpx; color: #444; line-height: 1.6; margin-bottom: 20rpx; display: block; }
.review-img { width: 220rpx; height: 220rpx; border-radius: 12rpx; background-color: #f9f9f9; }

.safe-bottom-area { height: 120rpx; }

/* 底部操作栏 */
.bottom-bar { 
  position: fixed; 
  bottom: 0; 
  left: 0; 
  width: 100%; 
  height: 110rpx; 
  background-color: #fff; 
  display: flex; 
  align-items: center; 
  padding: 0 20rpx; 
  box-shadow: 0 -4rpx 10rpx rgba(0,0,0,0.05); 
  box-sizing: border-box; 
  z-index: 999; 
  justify-content: space-between;
}
.icon-group {
  display: flex;
  width: 200rpx;
  justify-content: space-around;
}
.icon-btn { 
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.icon-text { 
  font-size: 24rpx; 
  color: #666; 
}
.btn-group { 
  flex: 1; 
  display: flex; 
  margin-left: 10rpx; 
}
.cart-btn, .buy-btn { 
  flex: 1; 
  height: 80rpx; 
  line-height: 80rpx; 
  font-size: 28rpx; 
  border-radius: 40rpx; 
  color: #fff; 
  font-weight: bold; 
}
.cart-btn { background: linear-gradient(90deg, #ffd01e, #ff8917); margin-right: 10rpx; }
.buy-btn { background: linear-gradient(90deg, #ff6034, #ee0a24); margin-left: 10rpx; }
button::after { border: none; }
</style>