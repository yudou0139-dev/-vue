<template>
  <view class="chat-container">
    <scroll-view class="msg-list" scroll-y="true" :scroll-into-view="scrollToView">
      
      <view class="safe-tip">
        <text>温馨提示：请勿泄露您的密码或银行卡信息</text>
      </view>

      <view 
        class="msg-row" 
        v-for="(msg, index) in messageList" 
        :key="msg.id"
        :id="'msg-' + msg.id"
        :class="msg.sender_type === 'user' ? 'row-right' : 'row-left'"
      >
        <image v-if="msg.sender_type === 'admin'" class="avatar" src="/static/kefu-avatar.png" mode="aspectFill"></image>
        
        <view class="msg-bubble" :class="msg.sender_type === 'user' ? 'bubble-user' : 'bubble-admin'">
          <text>{{ msg.content }}</text>
        </view>
        
        <image v-if="msg.sender_type === 'user'" class="avatar" src="https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0" mode="aspectFill"></image>
      </view>
      
      <view id="scroll-bottom" style="height: 20rpx;"></view>
    </scroll-view>

    <view class="input-area">
      <input 
        class="chat-input" 
        v-model="inputText" 
        placeholder="请输入您的问题..." 
        confirm-type="send"
        @confirm="sendMessage"
      />
      <button class="send-btn" :class="{'btn-active': inputText}" @click="sendMessage">发送</button>
    </view>
  </view>
</template>

<script setup>
import { ref, nextTick } from 'vue';
import { onShow, onHide, onUnload } from '@dcloudio/uni-app';

const BASE_URL = 'http://10.0.2.2:8000';
const messageList = ref([]);
const inputText = ref('');
const currentUserId = ref('');
const scrollToView = ref('');
let pollingTimer = null; // +++ 核心：用来存放定时器的变量 +++

onShow(() => {
  const userInfo = uni.getStorageSync('userInfo');
  if (!userInfo) {
    uni.showToast({ title: '请先登录', icon: 'none' });
    setTimeout(() => uni.navigateBack(), 1000);
    return;
  }
  currentUserId.value = userInfo.user_id;

  // 1. 进入页面先拉取一次
  fetchMessages(true); 

  // 2. +++ 开启自动拉取定时器 +++
  startPolling();
});

// +++ 核心：离开页面时必须销毁定时器，防止内存泄漏 +++
onHide(() => {
  stopPolling();
});
onUnload(() => {
  stopPolling();
});

const startPolling = () => {
  if (pollingTimer) return; // 防止重复开启
  pollingTimer = setInterval(() => {
    console.log('--- 自动拉取新消息 ---');
    fetchMessages(false); // 自动拉取时不需要显示 Loading 动画
  }, 3000); // 每 3 秒拉取一次，平衡了实时性和服务器压力
};

const stopPolling = () => {
  if (pollingTimer) {
    clearInterval(pollingTimer);
    pollingTimer = null;
  }
};

// 拉取历史消息
// showLoading: 是否显示加载中的小圆圈
const fetchMessages = (showLoading = false) => {
  if (showLoading) uni.showLoading({ title: '加载中...' });

  uni.request({
    url: `${BASE_URL}/api/messages/?user_id=${currentUserId.value}`,
    method: 'GET',
    success: (res) => {
      if (res.statusCode === 200) {
        // 只有当消息数量真的变了，才更新列表并滚动，避免闪烁
        if (res.data.length !== messageList.value.length) {
          messageList.value = res.data;
          scrollToBottom();
        }
      }
    },
    complete: () => {
      if (showLoading) uni.hideLoading();
    }
  });
};

// 发送消息
const sendMessage = () => {
  if (!inputText.value.trim()) return;
  
  const content = inputText.value;
  inputText.value = ''; 

  uni.request({
    url: `${BASE_URL}/api/messages/`,
    method: 'POST',
    data: {
      user_id: currentUserId.value,
      content: content,
      sender_type: 'user'
    },
    success: (res) => {
      if (res.statusCode === 201) {
        fetchMessages(false); // 发送后立刻刷新一次
      }
    }
  });
};

const scrollToBottom = () => {
  nextTick(() => {
    scrollToView.value = 'scroll-bottom';
  });
};
</script>

<style>
page { background-color: #f5f5f5; height: 100%; }
.chat-container { display: flex; flex-direction: column; height: 100vh; }

.msg-list { flex: 1; padding: 20rpx; box-sizing: border-box; }
.safe-tip { text-align: center; margin-bottom: 30rpx; }
.safe-tip text { background-color: #e5e5e5; color: #999; font-size: 22rpx; padding: 6rpx 20rpx; border-radius: 20rpx; }

.msg-row { display: flex; margin-bottom: 40rpx; align-items: flex-start; }
.row-left { justify-content: flex-start; }
.row-right { justify-content: flex-end; }

.avatar { width: 80rpx; height: 80rpx; border-radius: 50%; background-color: #ddd; }
.msg-bubble { max-width: 60%; padding: 20rpx 30rpx; border-radius: 16rpx; font-size: 28rpx; line-height: 1.5; word-break: break-all; }

.bubble-admin { background-color: #ffffff; margin-left: 20rpx; color: #333; border-top-left-radius: 4rpx; box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.02); }
.bubble-user { background-color: #07c160; margin-right: 20rpx; color: #fff; border-top-right-radius: 4rpx; box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.05); }

.input-area { display: flex; align-items: center; padding: 20rpx 30rpx; background-color: #f9f9f9; border-top: 1rpx solid #eee; padding-bottom: calc(20rpx + env(safe-area-inset-bottom)); }
.chat-input { flex: 1; background-color: #fff; height: 80rpx; border-radius: 40rpx; padding: 0 30rpx; font-size: 28rpx; }
.send-btn { width: 140rpx; height: 80rpx; line-height: 80rpx; border-radius: 40rpx; background-color: #ccc; color: #fff; font-size: 28rpx; margin-left: 20rpx; margin-right: 0;}
.btn-active { background-color: #07c160; }
.send-btn::after { border: none; }
</style>