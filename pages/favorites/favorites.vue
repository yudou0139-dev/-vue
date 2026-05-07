<template>
  <view class="container">
    
    <!-- 空状态展示 -->
    <view class="empty-box" v-if="favoritesList.length === 0">
      <text class="empty-icon">🌟</text>
      <text class="empty-text">您还没有收藏任何商品哦~</text>
    </view>

    <!-- 双列瀑布流商品列表 -->
    <view class="waterfall" v-else>
      <view 
        class="product-card" 
        v-for="(item, index) in favoritesList" 
        :key="item.id" 
        @click="goToDetail(item)"
      >
        <!-- 图片区域 -->
        <view class="img-box">
          <image class="product-img" :src="formatImageUrl(item.image)" mode="aspectFill"></image>
          
          <!-- +++ 核心细节：使用 .stop 阻止事件冒泡到父元素的 goToDetail +++ -->
          <view class="delete-btn" @click.stop="removeFavorite(item, index)">
            <text class="delete-icon">×</text>
          </view>
        </view>

        <!-- 信息区域 -->
        <view class="product-info">
          <text class="product-name">{{ item.name }}</text>
          <text class="product-price">￥{{ item.price }}</text>
        </view>
      </view>
    </view>

  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';

const BASE_URL = 'http://10.0.2.2:8000';
const favoritesList = ref([]);

// 每次进入页面重新拉取最新收藏
onShow(() => {
  fetchFavorites();
});

// 1. 获取收藏列表
const fetchFavorites = () => {
  const userInfo = uni.getStorageSync('userInfo');
  if (!userInfo) return;

  uni.showLoading({ title: '加载中...' });
  uni.request({
    url: `${BASE_URL}/api/favorites/?user_id=${userInfo.user_id}`,
    method: 'GET',
    success: (res) => {
      uni.hideLoading();
      if (res.statusCode === 200) {
        favoritesList.value = res.data;
      }
    }
  });
};

// 2. 点击卡片跳转详情页
const goToDetail = (item) => {
  // 把选中的商品存入缓存，供详情页读取
  uni.setStorageSync('currentProduct', item);
  uni.navigateTo({ url: '/pages/detail/detail' });
};

// 3. 点击右上角取消收藏
const removeFavorite = (item, index) => {
  const userInfo = uni.getStorageSync('userInfo');
  
  uni.showModal({
    title: '温馨提示',
    content: '确定不再喜欢这件商品了吗？',
    confirmColor: '#ff4d4f',
    success: (res) => {
      if (res.confirm) {
        // 第一步：乐观更新（不等后端返回，前端先假装删掉，让页面瞬间反应，提升用户体验）
        favoritesList.value.splice(index, 1);
        
        // 第二步：异步向后端发送真实的删除请求
        uni.request({
          url: `${BASE_URL}/api/favorites/?user_id=${userInfo.user_id}&product_id=${item.id}`,
          method: 'DELETE',
          success: (delRes) => {
            if (delRes.statusCode === 200) {
              uni.showToast({ title: '已取消收藏', icon: 'success' });
            } else {
              // 如果后端删除失败，这里其实应该把商品再塞回列表（为简化演示暂不处理异常回滚）
              uni.showToast({ title: '操作失败，请重试', icon: 'none' });
            }
          }
        });
      }
    }
  });
};

// 图片地址格式化工具
const formatImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return BASE_URL + path;
};
</script>

<style>
page { background-color: #f6f6f6; }
.container { padding: 20rpx; }

/* 瀑布流布局 */
.waterfall { display: flex; flex-wrap: wrap; justify-content: space-between; }
.product-card { width: 48%; background-color: #fff; border-radius: 16rpx; margin-bottom: 24rpx; overflow: hidden; box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.04); position: relative; }

/* 图片与删除按钮组合 */
.img-box { position: relative; width: 100%; height: 400rpx; }
.product-img { width: 100%; height: 100%; background-color: #f9f9f9; }

/* 精美的半透明删除按钮 */
.delete-btn { position: absolute; top: 16rpx; right: 16rpx; width: 50rpx; height: 50rpx; background-color: rgba(0,0,0,0.4); border-radius: 50%; display: flex; align-items: center; justify-content: center; z-index: 10; backdrop-filter: blur(4px); }
.delete-icon { color: #fff; font-size: 38rpx; line-height: 1; margin-top: -4rpx; font-weight: 300; }

/* 底部信息 */
.product-info { padding: 20rpx; }
.product-name { font-size: 28rpx; color: #333; font-weight: bold; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block; margin-bottom: 12rpx; }
.product-price { font-size: 32rpx; color: #ff4d4f; font-weight: 900; }

/* 空状态 */
.empty-box { margin-top: 300rpx; text-align: center; display: flex; flex-direction: column; align-items: center; }
.empty-icon { font-size: 100rpx; margin-bottom: 20rpx; opacity: 0.5; }
.empty-text { font-size: 28rpx; color: #999; }
</style>