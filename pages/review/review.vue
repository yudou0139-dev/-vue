<template>
  <view class="container">
    <!-- 顶部商品信息回显 -->
    <view class="goods-info">
      <image class="goods-img" :src="formatImageUrl(product.image)" mode="aspectFill"></image>
      <text class="goods-name">{{ product.name }}</text>
    </view>

    <!-- 评分区 -->
    <view class="rate-box">
      <text class="rate-title">综合评分</text>
      <view class="stars">
        <text 
          v-for="i in 5" :key="i" 
          class="star" 
          :class="{ 'star-active': i <= rating }"
          @click="rating = i"
        >★</text>
      </view>
    </view>

    <!-- 评价内容输入区 -->
    <view class="input-box">
      <textarea 
        class="textarea" 
        v-model="content" 
        placeholder="宝贝满足你的期待吗？说说它的优点和美中不足吧..." 
        maxlength="200"
      ></textarea>
      <text class="word-count">{{ content.length }}/200</text>
    </view>

    <!-- 图片上传区 -->
    <view class="upload-box">
      <text class="upload-title">添加买家秀</text>
      <view class="image-list">
        <!-- 已经选好的图片预览 -->
        <view class="image-item" v-if="tempImagePath">
          <image class="preview-img" :src="tempImagePath" mode="aspectFill"></image>
          <text class="delete-img" @click="tempImagePath = ''">×</text>
        </view>
        <!-- 上传按钮 -->
        <view class="upload-btn" @click="chooseImage" v-if="!tempImagePath">
          <text class="upload-icon">+</text>
          <text class="upload-text">上传照片</text>
        </view>
      </view>
    </view>

    <!-- 底部提交按钮 -->
    <button class="submit-btn" :class="{ 'btn-disabled': !content }" @click="submitReview">发布评价</button>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';

const BASE_URL = 'http://10.0.2.2:8000';
const product = ref({});
const rating = ref(5);
const content = ref('');
const tempImagePath = ref(''); // 存在手机本地的图片临时路径

onLoad(() => {
  // 从缓存中读取要评价的商品信息
  const targetProduct = uni.getStorageSync('reviewProduct');
  if (targetProduct) {
    product.value = targetProduct;
  }
});

const formatImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return BASE_URL + path;
};

// 1. 调用手机相册/相机选图
const chooseImage = () => {
  uni.chooseImage({
    count: 1, // 这里简化为单图上传
    sizeType: ['compressed'], // 压缩图
    sourceType: ['album', 'camera'], // 可以从相册选，也可以直接拍
    success: (res) => {
      tempImagePath.value = res.tempFilePaths[0];
    }
  });
};

// 2. 提交评价（带图表单上传的核心逻辑！）
const submitReview = () => {
  if (!content.value.trim()) {
    uni.showToast({ title: '写点评价吧~', icon: 'none' });
    return;
  }

  const userInfo = uni.getStorageSync('userInfo');
  uni.showLoading({ title: '发布中...', mask: true });

  // 如果有图片，必须使用 uni.uploadFile 而不是 uni.request
  if (tempImagePath.value) {
    uni.uploadFile({
      url: `${BASE_URL}/api/reviews/`,
      filePath: tempImagePath.value, // 要上传的本地文件路径
      name: 'image', // 后端接收文件的字段名 request.FILES.get('image')
      formData: { // 其他文本数据放在 formData 里
        'user_id': userInfo.user_id,
        'product_id': product.value.id,
        'rating': rating.value,
        'content': content.value
      },
      success: (res) => {
        uni.hideLoading();
        // uploadFile 返回的 data 是字符串，需要解析
        const data = JSON.parse(res.data);
        if (res.statusCode === 200) {
          uni.showToast({ title: '发布成功！', icon: 'success' });
          setTimeout(() => { uni.navigateBack(); }, 1500);
        }
      }
    });
  } else {
    // 如果没选图片，退化为普通的 uni.request
    uni.request({
      url: `${BASE_URL}/api/reviews/`,
      method: 'POST',
      data: {
        user_id: userInfo.user_id,
        product_id: product.value.id,
        rating: rating.value,
        content: content.value
      },
      success: (res) => {
        uni.hideLoading();
        if (res.statusCode === 200) {
          uni.showToast({ title: '发布成功！', icon: 'success' });
          setTimeout(() => { uni.navigateBack(); }, 1500);
        }
      }
    });
  }
};
</script>

<style>
page { background-color: #f5f5f5; }
.container { padding: 20rpx; }

.goods-info { display: flex; align-items: center; background-color: #fff; padding: 20rpx; border-radius: 16rpx; margin-bottom: 20rpx; }
.goods-img { width: 100rpx; height: 100rpx; border-radius: 8rpx; margin-right: 20rpx; }
.goods-name { font-size: 28rpx; color: #333; font-weight: bold; flex: 1; }

.rate-box { background-color: #fff; padding: 30rpx; border-radius: 16rpx; margin-bottom: 20rpx; display: flex; align-items: center; }
.rate-title { font-size: 30rpx; font-weight: bold; margin-right: 30rpx; }
.stars { display: flex; }
.star { font-size: 50rpx; color: #e5e5e5; margin-right: 10rpx; transition: color 0.2s; }
.star-active { color: #ffca28; } /* 点亮的金色星星 */

.input-box { background-color: #fff; padding: 30rpx; border-radius: 16rpx; margin-bottom: 20rpx; position: relative; }
.textarea { width: 100%; height: 240rpx; font-size: 28rpx; line-height: 1.5; }
.word-count { position: absolute; bottom: 20rpx; right: 30rpx; font-size: 24rpx; color: #999; }

.upload-box { background-color: #fff; padding: 30rpx; border-radius: 16rpx; margin-bottom: 40rpx; }
.upload-title { font-size: 30rpx; font-weight: bold; display: block; margin-bottom: 20rpx; }
.image-list { display: flex; }
.upload-btn { width: 160rpx; height: 160rpx; background-color: #f9f9f9; border: 2rpx dashed #d9d9d9; border-radius: 12rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.upload-icon { font-size: 60rpx; color: #999; line-height: 1; margin-bottom: 10rpx; }
.upload-text { font-size: 24rpx; color: #999; }

.image-item { position: relative; width: 160rpx; height: 160rpx; }
.preview-img { width: 100%; height: 100%; border-radius: 12rpx; }
.delete-img { position: absolute; top: -16rpx; right: -16rpx; width: 40rpx; height: 40rpx; background-color: rgba(0,0,0,0.5); color: #fff; border-radius: 50%; text-align: center; line-height: 36rpx; font-size: 30rpx; }

.submit-btn { width: 100%; height: 88rpx; line-height: 88rpx; background: linear-gradient(90deg, #ff6034, #ee0a24); color: #fff; border-radius: 44rpx; font-size: 32rpx; font-weight: bold; margin-top: 40rpx; }
.btn-disabled { background: #ccc; }
button::after { border: none; }
</style>