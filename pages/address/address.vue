<template>
  <view class="container">
    <view class="form-box">
      <view class="form-item">
        <text class="label">收件人</text>
        <input class="input" v-model="formData.receiver_name" placeholder="请填写收件人姓名" placeholder-class="ph-color"/>
      </view>
      <view class="form-item">
        <text class="label">手机号码</text>
        <input class="input" type="number" maxlength="11" v-model="formData.phone_number" placeholder="请填写收件人手机号" placeholder-class="ph-color"/>
      </view>
      <view class="form-item">
        <text class="label">省份</text>
        <input class="input" v-model="formData.province" placeholder="例如：四川省" placeholder-class="ph-color"/>
      </view>
      <view class="form-item">
        <text class="label">城市</text>
        <input class="input" v-model="formData.city" placeholder="例如：绵阳市" placeholder-class="ph-color"/>
      </view>
      <view class="form-item">
        <text class="label">区县</text>
        <input class="input" v-model="formData.district" placeholder="例如：涪城区" placeholder-class="ph-color"/>
      </view>
      <view class="form-item align-top">
        <text class="label">详细地址</text>
        <textarea class="textarea" v-model="formData.detail_address" placeholder="街道门牌、楼层房间号等信息" placeholder-class="ph-color"></textarea>
      </view>
    </view>

    <view class="btn-box">
      <button class="save-btn" @click="saveAddress">保存并使用</button>
    </view>
  </view>
</template>

<script setup>
import { reactive } from 'vue';

const BASE_URL = 'http://10.0.2.2:8000';

const formData = reactive({
  receiver_name: '',
  phone_number: '',
  province: '',
  city: '',
  district: '',
  detail_address: ''
});

const saveAddress = () => {
  // 1. 简单的表单校验
  if (!formData.receiver_name || !formData.phone_number || !formData.province || !formData.detail_address) {
    uni.showToast({ title: '请将必填信息填写完整', icon: 'none' });
    return;
  }
  if (formData.phone_number.length !== 11) {
    uni.showToast({ title: '手机号格式不正确', icon: 'none' });
    return;
  }

  const userInfo = uni.getStorageSync('userInfo');
  if (!userInfo) {
    uni.showToast({ title: '请先登录', icon: 'none' });
    return;
  }

  uni.showLoading({ title: '保存中...' });

  // 2. 向后端发送 POST 请求，存入数据库
    uni.request({
      url: `${BASE_URL}/api/address/`,
      method: 'POST',
      data: {
        user: userInfo.user_id || userInfo.id, // 做了个双保险，防止取不到用户ID
        receiver_name: formData.receiver_name,
        phone_number: formData.phone_number,
        province: formData.province,
        city: formData.city,
        district: formData.district,
        detail_address: formData.detail_address,
        is_default: true
      },
      success: (res) => {
        uni.hideLoading();
        if (res.statusCode === 200 || res.statusCode === 201) {
          uni.showToast({ title: '地址保存成功', icon: 'success' });
          setTimeout(() => {
            uni.navigateBack();
          }, 1000);
        } else {
          // +++ 核心调试：把 Django 的真实报错弹窗显示出来 +++
          console.error("后端真实报错:", res.data);
          uni.showModal({
            title: '发现 Bug！后端说：',
            content: JSON.stringify(res.data),
            showCancel: false
          });
        }
      },
      fail: (err) => {
        uni.hideLoading();
        uni.showToast({ title: '网络彻底断开，请检查 Django 是否运行', icon: 'none' });
      }
    });
};
</script>

<style>
page { background-color: #f5f5f5; }
.container { padding: 20rpx; }
.form-box { background-color: #fff; border-radius: 16rpx; padding: 0 30rpx; }
.form-item { display: flex; align-items: center; border-bottom: 1rpx solid #eee; padding: 30rpx 0; }
.form-item:last-child { border-bottom: none; }
.align-top { align-items: flex-start; }
.label { width: 160rpx; font-size: 30rpx; color: #333; }
.input { flex: 1; font-size: 30rpx; color: #333; }
.textarea { flex: 1; height: 120rpx; font-size: 30rpx; color: #333; width: 100%; }
.ph-color { color: #ccc; }

.btn-box { margin-top: 60rpx; padding: 0 20rpx; }
.save-btn { background: linear-gradient(90deg, #ff6034, #ee0a24); color: #fff; border-radius: 45rpx; height: 90rpx; line-height: 90rpx; font-size: 32rpx; font-weight: bold; }
.save-btn::after { border: none; }
</style>