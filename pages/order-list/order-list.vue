<template>
  <view class="container">
    <view class="empty-box" v-if="orderList.length === 0">
      <text class="empty-text">您还没有下过订单哦~</text>
    </view>

    <view class="order-list" v-else>
      <view class="order-card" v-for="order in orderList" :key="order.id">
        
        <view class="order-header">
          <text class="order-sn">订单号：{{ order.order_sn }}</text>
          <text class="order-status" :class="'status-' + order.status">{{ getStatusText(order.status) }}</text>
        </view>

        <view class="order-items">
          <view class="goods-item" v-for="item in order.items" :key="item.id" @click="checkAndGoDetail(item)">
            <image class="goods-img" :src="formatImageUrl(item.product_image)" mode="aspectFill"></image>
            <view class="goods-info">
              <text class="goods-name">{{ item.product_name }}</text>
              <text class="goods-sku">颜色: {{ item.selected_color || '默认' }} | 尺码: {{ item.selected_size || '默认' }}</text>
              <view class="price-qty">
                <text class="goods-price">￥{{ item.price }}</text>
                <text class="goods-qty">x{{ item.quantity }}</text>
              </view>
            </view>
          </view>
        </view>

        <view class="order-footer">
          <view class="time-box">
            <text class="order-time">{{ formatDate(order.created_at) }}</text>
            <text class="expire-tip" v-if="order.status === 1"> (30分钟未支付自动取消)</text>
          </view>
          <view class="total-box">
            <text class="total-label">实付款：</text>
            <text class="total-amount">￥{{ order.total_amount }}</text>
          </view>
        </view>

        <view class="action-box">
          <!-- ========================================== -->
          <!-- +++ 本次新增：取消订单按钮 (仅待支付和待发货状态显示) +++ -->
          <!-- ========================================== -->
          <button class="cancel-btn" v-if="order.status === 1 || order.status === 2" @click="handleCancelOrder(order.order_sn)">取消订单</button>

          <button class="pay-btn" v-if="order.status === 1" @click="rePay(order)">立即付款</button>
          <button class="review-btn" v-if="order.status === 4" @click="goToReview(order.items[0])">评价晒单</button>
        </view>

      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';

const BASE_URL = 'http://10.0.2.2:8000';
const orderList = ref([]);

onShow(() => {
  fetchOrders();
});

const fetchOrders = () => {
  const userInfo = uni.getStorageSync('userInfo');
  if (!userInfo) return;

  uni.showLoading({ title: '加载中...' });
  uni.request({
    url: `${BASE_URL}/api/orders/?user_id=${userInfo.user_id}`,
    method: 'GET',
    success: (res) => {
      uni.hideLoading();
      if (res.statusCode === 200) {
        orderList.value = res.data;
      }
    }
  });
};

const formatImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return BASE_URL + path;
};

const getStatusText = (status) => {
  const statusMap = { 1: '待支付', 2: '待发货', 3: '已发货', 4: '已完成', 5: '已取消' };
  return statusMap[status] || '未知状态';
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

// ==========================================
// +++ 本次新增：处理取消订单的网络请求 +++
// ==========================================
const handleCancelOrder = (orderSn) => {
  uni.showModal({
    title: '温馨提示',
    content: '您确定要取消这个订单吗？',
    confirmColor: '#ff4d4f', 
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '取消中...' });
        uni.request({
          url: `${BASE_URL}/api/orders/`, 
          method: 'PUT',
          data: {
            order_sn: orderSn,
            action: 'cancel'
          },
          success: (res) => {
            uni.hideLoading();
            if (res.statusCode === 200) {
              uni.showToast({ title: '订单已取消', icon: 'success' });
              fetchOrders(); // 取消成功后刷新列表
            } else {
              uni.showToast({ title: res.data.error || '取消失败', icon: 'none' });
            }
          },
          fail: () => {
            uni.hideLoading();
            uni.showToast({ title: '网络异常', icon: 'none' });
          }
        });
      }
    }
  });
};

const rePay = (order) => {
  uni.showModal({
    title: '模拟收银台',
    content: `需支付 ￥${order.total_amount} 元\n订单号：${order.order_sn}`,
    confirmText: '确认支付',
    cancelText: '取消',
    confirmColor: '#07c160',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '支付处理中...' });
        uni.request({
          url: `${BASE_URL}/api/pay/`,
          method: 'POST',
          data: { order_sn: order.order_sn },
          success: (payRes) => {
            uni.hideLoading();
            if (payRes.statusCode === 200) {
              uni.showToast({ title: '支付成功！', icon: 'success' });
              fetchOrders(); 
            }
          }
        });
      }
    }
  });
};

const checkAndGoDetail = (item) => {
  const productId = item.product || item.product_id; 
  if (!productId) {
    uni.showToast({ title: '商品数据异常，无法查看', icon: 'none' });
    console.log('异常的商品数据：', item); 
    return;
  }

  uni.showLoading({ title: '检查商品状态...' });
  uni.request({
    url: `${BASE_URL}/api/products/?id=${productId}`,
    method: 'GET',
    success: (res) => {
      uni.hideLoading();
      if (res.statusCode === 200 && res.data && res.data.length > 0) {
        uni.setStorageSync('currentProduct', res.data[0]);
        uni.navigateTo({ url: '/pages/detail/detail' });
      } else {
        uni.showToast({ title: '抱歉，该商品已下架', icon: 'none', duration: 2000 });
      }
    },
    fail: () => {
      uni.hideLoading();
      uni.showToast({ title: '网络异常，请重试', icon: 'none' });
    }
  });
};

const goToReview = (item) => {
  uni.setStorageSync('reviewProduct', {
    id: item.product || item.product_id, 
    name: item.product_name,
    image: item.product_image
  });
  uni.navigateTo({ url: '/pages/review/review' });
};
</script>

<style>
page { background-color: #f5f5f5; }
.container { padding: 20rpx; }

.empty-box { margin-top: 200rpx; text-align: center; }
.empty-text { font-size: 28rpx; color: #999; }

.order-card { background-color: #fff; border-radius: 16rpx; padding: 30rpx; margin-bottom: 20rpx; box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.02); }

.order-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 20rpx; border-bottom: 1rpx solid #f0f0f0; margin-bottom: 20rpx; }
.order-sn { font-size: 26rpx; color: #666; }
.order-status { font-size: 28rpx; font-weight: bold; }
.status-1 { color: #ff8917; } 
.status-2 { color: #ff4d4f; } 
.status-3, .status-4 { color: #07c160; } 
.status-5 { color: #999; } 

.goods-item { display: flex; margin-bottom: 20rpx; }
.goods-item:last-child { margin-bottom: 0; }
.goods-img { width: 140rpx; height: 140rpx; border-radius: 10rpx; margin-right: 20rpx; background-color: #f9f9f9; }
.goods-info { flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
.goods-name { font-size: 28rpx; color: #333; font-weight: bold; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.goods-sku { font-size: 24rpx; color: #999; margin-top: 10rpx; }
.price-qty { display: flex; justify-content: space-between; align-items: baseline; margin-top: auto; }
.goods-price { font-size: 30rpx; color: #333; font-weight: bold; }
.goods-qty { font-size: 26rpx; color: #999; }

.order-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 20rpx; padding-top: 20rpx; border-top: 1rpx dashed #f0f0f0; }
.time-box { display: flex; flex-direction: column; }
.order-time { font-size: 24rpx; color: #b2b2b2; }
.expire-tip { font-size: 22rpx; color: #ff8917; margin-top: 6rpx; } 
.total-box { display: flex; align-items: baseline; }
.total-label { font-size: 26rpx; color: #333; }
.total-amount { font-size: 36rpx; color: #ff4d4f; font-weight: bold; }

.action-box { display: flex; justify-content: flex-end; align-items: center; margin-top: 30rpx; }

/* +++ 本次新增：取消订单按钮样式 +++ */
.cancel-btn { margin: 0 20rpx 0 0; width: 180rpx; height: 60rpx; line-height: 56rpx; font-size: 26rpx; color: #666; background: transparent; border: 2rpx solid #ccc; border-radius: 30rpx; text-align: center; }
.cancel-btn::after { border: none; }

.pay-btn { margin: 0; width: 180rpx; height: 60rpx; line-height: 60rpx; font-size: 26rpx; color: #fff; background: linear-gradient(90deg, #ff6034, #ee0a24); border-radius: 30rpx; text-align: center; }
.pay-btn::after { border: none; }

.review-btn { margin: 0; width: 180rpx; height: 60rpx; line-height: 56rpx; font-size: 26rpx; color: #ff4d4f; background: #fff; border: 2rpx solid #ff4d4f; border-radius: 30rpx; text-align: center; }
.review-btn::after { border: none; }
</style>