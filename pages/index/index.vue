<template>
  <view class="container">
    <!-- 顶部搜索栏 -->
    <view class="search-header">
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input 
          class="search-input" 
          v-model="searchKeyword" 
          placeholder="搜索您喜欢的商品、风格" 
          confirm-type="search"
          @confirm="doSearch" 
        />
        <text class="clear-icon" v-if="searchKeyword" @click="clearSearch">✖</text>
      </view>
      <text class="search-btn" @click="doSearch">搜索</text>
    </view>

    <view class="header">
        <text class="title">品牌专属衣橱</text>
        <view class="ai-tag-box" v-if="activeCategoryId === null && !searchKeyword">
          <text class="ai-icon">✨</text>
          <text class="ai-text">AI 基于您的偏好与加购行为实时推荐</text>
        </view>
    </view>

    <!-- 分类滑动栏 -->
    <scroll-view class="category-scroll" scroll-x="true" :show-scrollbar="false">
      <view 
        class="category-item" 
        :class="{ 'category-active': activeCategoryId === null }"
        @click="handleCategoryChange(null)"
      >
        推荐
      </view>
      <view 
        class="category-item" 
        :class="{ 'category-active': activeCategoryId === item.id }"
        v-for="item in categories" 
        :key="item.id"
        @click="handleCategoryChange(item.id)"
      >
        {{ item.name }}
      </view>
    </scroll-view>

    <!-- 商品列表 -->
    <view class="product-list">
      <view class="product-card" v-for="item in productList" :key="item.id" @click="goToDetail(item)">
        <image class="product-image" :src="formatImageUrl(item.image)" mode="aspectFill"></image>
        
        <view class="product-info">
          <text class="product-name">{{ item.name }}</text>
          <text class="product-desc">{{ item.description }}</text>
          <text class="product-price">￥{{ item.price }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
// +++ 核心修复 1：引入 onShow 代替 onMounted +++
import { onShow } from '@dcloudio/uni-app';

const productList = ref([]);
const categories = ref([]); 
const activeCategoryId = ref(null); 
const searchKeyword = ref('');
const BASE_URL = 'http://10.0.2.2:8000';

// +++ 核心修复 2：使用 onShow，每次切回首页都重新触发推荐算法 +++
onShow(() => {
  fetchCategories(); 
  fetchProducts();   
});

const fetchCategories = () => {
  uni.request({
    url: `${BASE_URL}/api/categories/`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        categories.value = res.data;
      }
    }
  });
};

const handleCategoryChange = (id) => {
  activeCategoryId.value = id;
  searchKeyword.value = ''; 
  fetchProducts();
};

const doSearch = () => {
  if (!searchKeyword.value.trim()) return;
  activeCategoryId.value = null; 
  fetchProducts(); 
};

const clearSearch = () => {
  searchKeyword.value = '';
  fetchProducts(); 
};

const fetchProducts = () => {
  const userInfo = uni.getStorageSync('userInfo');
  
  let url = '';
  
  if (searchKeyword.value) {
    url = `${BASE_URL}/api/products/?keyword=${encodeURIComponent(searchKeyword.value)}`;
  } else if (activeCategoryId.value === null) {
    
    // ==========================================
    // +++ 核心：构建带 user_id 和 preference 的推荐请求 +++
    // ==========================================
    let queryParams = [];
    if (userInfo) {
      queryParams.push(`user_id=${userInfo.user_id}`);
      
      // 读取本地存的 VIP 偏好记录
      const savedProfile = uni.getStorageSync('userProfile_' + userInfo.user_id);
      if (savedProfile && savedProfile.style_preference) {
        queryParams.push(`preference=${savedProfile.style_preference}`);
      }
    }
    const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
    url = `${BASE_URL}/api/recommend/${queryString}`;
    
  } else {
    url = `${BASE_URL}/api/products/?category_id=${activeCategoryId.value}`;
  }
  uni.request({
    url: url,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        productList.value = res.data;
        if (res.data.length === 0 && searchKeyword.value) {
          uni.showToast({ title: '没有找到相关商品', icon: 'none' });
        }
      }
    },
    fail: (err) => {
      console.error('网络请求失败:', err);
      uni.showToast({ title: '获取商品失败', icon: 'none' });
    }
  });
};

const formatImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return BASE_URL + path;
};

const goToDetail = (item) => {
  uni.setStorageSync('currentProduct', item);
  uni.navigateTo({ url: '/pages/detail/detail' });
};
</script>

<style>
page { background-color: #f6f6f6; }
.container { padding: 20rpx; padding-top: 10rpx;}

/* +++ 搜索栏样式 +++ */
.search-header { display: flex; align-items: center; margin-bottom: 20rpx; position: sticky; top: 0; z-index: 99; background-color: #f6f6f6; padding: 10rpx 0;}
.search-box { flex: 1; display: flex; align-items: center; background-color: #fff; height: 70rpx; border-radius: 35rpx; padding: 0 20rpx; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.03); }
.search-icon { font-size: 32rpx; color: #999; margin-right: 10rpx; }
.search-input { flex: 1; font-size: 28rpx; color: #333; height: 100%; }
.clear-icon { padding: 10rpx; color: #ccc; font-size: 28rpx; }
.search-btn { font-size: 30rpx; color: #333; margin-left: 20rpx; font-weight: bold; }

.header { margin: 10rpx 0 20rpx 0; }
.title { font-size: 40rpx; font-weight: 800; color: #333; }
.product-list { display: flex; flex-wrap: wrap; justify-content: space-between; }
.product-card { width: 48%; background-color: #ffffff; border-radius: 16rpx; margin-bottom: 24rpx; overflow: hidden; box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.05); }
.product-image { width: 100%; height: 380rpx; }
.product-info { padding: 16rpx; }
.product-name { font-size: 28rpx; color: #333; font-weight: bold; display: block; margin-bottom: 8rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.product-desc { font-size: 24rpx; color: #999; display: block; margin-bottom: 12rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.product-price { font-size: 32rpx; color: #ff4d4f; font-weight: 800; }
.ai-tag-box { display: flex; align-items: center; background-color: #fff3e0; padding: 8rpx 20rpx; border-radius: 30rpx; margin-top: 10rpx; width: fit-content; }
.ai-icon { font-size: 24rpx; margin-right: 8rpx; }
.ai-text { font-size: 22rpx; color: #ff8c00; font-weight: bold; }

.category-scroll {
  white-space: nowrap; 
  margin-bottom: 24rpx;
}
.category-item {
  display: inline-block;
  padding: 10rpx 30rpx;
  font-size: 30rpx;
  color: #666;
  transition: all 0.2s;
}
.category-active {
  color: #333;
  font-size: 34rpx;
  font-weight: 900;
  position: relative;
}
.category-active::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 6rpx;
  background-color: #ff4d4f;
  border-radius: 4rpx;
}
</style>