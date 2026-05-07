if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global = uni.requireGlobal();
  ArrayBuffer = global.ArrayBuffer;
  Int8Array = global.Int8Array;
  Uint8Array = global.Uint8Array;
  Uint8ClampedArray = global.Uint8ClampedArray;
  Int16Array = global.Int16Array;
  Uint16Array = global.Uint16Array;
  Int32Array = global.Int32Array;
  Uint32Array = global.Uint32Array;
  Float32Array = global.Float32Array;
  Float64Array = global.Float64Array;
  BigInt64Array = global.BigInt64Array;
  BigUint64Array = global.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  const ON_SHOW = "onShow";
  const ON_HIDE = "onHide";
  const ON_LOAD = "onLoad";
  const ON_UNLOAD = "onUnload";
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  const createLifeCycleHook = (lifecycle, flag = 0) => (hook, target = vue.getCurrentInstance()) => {
    !vue.isInSSRComponentSetup && vue.injectHook(lifecycle, hook, target);
  };
  const onShow = /* @__PURE__ */ createLifeCycleHook(
    ON_SHOW,
    1 | 2
    /* HookFlags.PAGE */
  );
  const onHide = /* @__PURE__ */ createLifeCycleHook(
    ON_HIDE,
    1 | 2
    /* HookFlags.PAGE */
  );
  const onLoad = /* @__PURE__ */ createLifeCycleHook(
    ON_LOAD,
    2
    /* HookFlags.PAGE */
  );
  const onUnload = /* @__PURE__ */ createLifeCycleHook(
    ON_UNLOAD,
    2
    /* HookFlags.PAGE */
  );
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const BASE_URL$c = "http://10.0.2.2:8000";
  const _sfc_main$d = {
    __name: "index",
    setup(__props, { expose: __expose }) {
      __expose();
      const productList = vue.ref([]);
      const categories = vue.ref([]);
      const activeCategoryId = vue.ref(null);
      const searchKeyword = vue.ref("");
      onShow(() => {
        fetchCategories();
        fetchProducts();
      });
      const fetchCategories = () => {
        uni.request({
          url: `${BASE_URL$c}/api/categories/`,
          method: "GET",
          success: (res) => {
            if (res.statusCode === 200) {
              categories.value = res.data;
            }
          }
        });
      };
      const handleCategoryChange = (id) => {
        activeCategoryId.value = id;
        searchKeyword.value = "";
        fetchProducts();
      };
      const doSearch = () => {
        if (!searchKeyword.value.trim())
          return;
        activeCategoryId.value = null;
        fetchProducts();
      };
      const clearSearch = () => {
        searchKeyword.value = "";
        fetchProducts();
      };
      const fetchProducts = () => {
        const userInfo = uni.getStorageSync("userInfo");
        let url = "";
        if (searchKeyword.value) {
          url = `${BASE_URL$c}/api/products/?keyword=${encodeURIComponent(searchKeyword.value)}`;
        } else if (activeCategoryId.value === null) {
          let queryParams = [];
          if (userInfo) {
            queryParams.push(`user_id=${userInfo.user_id}`);
            const savedProfile = uni.getStorageSync("userProfile_" + userInfo.user_id);
            if (savedProfile && savedProfile.style_preference) {
              queryParams.push(`preference=${savedProfile.style_preference}`);
            }
          }
          const queryString = queryParams.length > 0 ? `?${queryParams.join("&")}` : "";
          url = `${BASE_URL$c}/api/recommend/${queryString}`;
        } else {
          url = `${BASE_URL$c}/api/products/?category_id=${activeCategoryId.value}`;
        }
        uni.request({
          url,
          method: "GET",
          success: (res) => {
            if (res.statusCode === 200) {
              productList.value = res.data;
              if (res.data.length === 0 && searchKeyword.value) {
                uni.showToast({ title: "没有找到相关商品", icon: "none" });
              }
            }
          },
          fail: (err) => {
            formatAppLog("error", "at pages/index/index.vue:148", "网络请求失败:", err);
            uni.showToast({ title: "获取商品失败", icon: "none" });
          }
        });
      };
      const formatImageUrl = (path) => {
        if (!path)
          return "";
        if (path.startsWith("http"))
          return path;
        return BASE_URL$c + path;
      };
      const goToDetail = (item) => {
        uni.setStorageSync("currentProduct", item);
        uni.navigateTo({ url: "/pages/detail/detail" });
      };
      const __returned__ = { productList, categories, activeCategoryId, searchKeyword, BASE_URL: BASE_URL$c, fetchCategories, handleCategoryChange, doSearch, clearSearch, fetchProducts, formatImageUrl, goToDetail, ref: vue.ref, get onShow() {
        return onShow;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$c(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "search-header" }, [
        vue.createElementVNode("view", { class: "search-box" }, [
          vue.createElementVNode("text", { class: "search-icon" }, "🔍"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "search-input",
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.searchKeyword = $event),
              placeholder: "搜索您喜欢的商品、风格",
              "confirm-type": "search",
              onConfirm: $setup.doSearch
            },
            null,
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [vue.vModelText, $setup.searchKeyword]
          ]),
          $setup.searchKeyword ? (vue.openBlock(), vue.createElementBlock("text", {
            key: 0,
            class: "clear-icon",
            onClick: $setup.clearSearch
          }, "✖")) : vue.createCommentVNode("v-if", true)
        ]),
        vue.createElementVNode("text", {
          class: "search-btn",
          onClick: $setup.doSearch
        }, "搜索")
      ]),
      vue.createElementVNode("view", { class: "header" }, [
        vue.createElementVNode("text", { class: "title" }, "品牌专属衣橱"),
        $setup.activeCategoryId === null && !$setup.searchKeyword ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "ai-tag-box"
        }, [
          vue.createElementVNode("text", { class: "ai-icon" }, "✨"),
          vue.createElementVNode("text", { class: "ai-text" }, "AI 基于您的偏好与加购行为实时推荐")
        ])) : vue.createCommentVNode("v-if", true)
      ]),
      vue.createElementVNode("scroll-view", {
        class: "category-scroll",
        "scroll-x": "true",
        "show-scrollbar": false
      }, [
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["category-item", { "category-active": $setup.activeCategoryId === null }]),
            onClick: _cache[1] || (_cache[1] = ($event) => $setup.handleCategoryChange(null))
          },
          " 推荐 ",
          2
          /* CLASS */
        ),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($setup.categories, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: vue.normalizeClass(["category-item", { "category-active": $setup.activeCategoryId === item.id }]),
              key: item.id,
              onClick: ($event) => $setup.handleCategoryChange(item.id)
            }, vue.toDisplayString(item.name), 11, ["onClick"]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "product-list" }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($setup.productList, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "product-card",
              key: item.id,
              onClick: ($event) => $setup.goToDetail(item)
            }, [
              vue.createElementVNode("image", {
                class: "product-image",
                src: $setup.formatImageUrl(item.image),
                mode: "aspectFill"
              }, null, 8, ["src"]),
              vue.createElementVNode("view", { class: "product-info" }, [
                vue.createElementVNode(
                  "text",
                  { class: "product-name" },
                  vue.toDisplayString(item.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "product-desc" },
                  vue.toDisplayString(item.description),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "product-price" },
                  "￥" + vue.toDisplayString(item.price),
                  1
                  /* TEXT */
                )
              ])
            ], 8, ["onClick"]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ])
    ]);
  }
  const PagesIndexIndex = /* @__PURE__ */ _export_sfc(_sfc_main$d, [["render", _sfc_render$c], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/index/index.vue"]]);
  const BASE_URL$b = "http://10.0.2.2:8000";
  const _sfc_main$c = {
    __name: "login",
    setup(__props, { expose: __expose }) {
      __expose();
      const isLoginMode = vue.ref(true);
      const formData = vue.reactive({
        username: "",
        password: "",
        email: ""
      });
      const confirmPassword = vue.ref("");
      const toggleMode = () => {
        isLoginMode.value = !isLoginMode.value;
        formData.password = "";
        confirmPassword.value = "";
      };
      const handleSubmit = () => {
        if (!formData.username) {
          uni.showToast({ title: "账号不能为空哦", icon: "none" });
          return;
        }
        if (!formData.password) {
          uni.showToast({ title: "密码不能为空哦", icon: "none" });
          return;
        }
        if (!isLoginMode.value) {
          if (!formData.email) {
            uni.showToast({ title: "请填写绑定的邮箱", icon: "none" });
            return;
          }
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(formData.email)) {
            uni.showToast({ title: "邮箱格式看起来不对劲", icon: "none" });
            return;
          }
          if (formData.password.length < 6) {
            uni.showToast({ title: "为了安全，密码至少需要6位", icon: "none" });
            return;
          }
          if (!confirmPassword.value) {
            uni.showToast({ title: "请输入确认密码", icon: "none" });
            return;
          }
          if (formData.password !== confirmPassword.value) {
            uni.showToast({ title: "两次输入的密码不一致，请重新检查", icon: "none" });
            return;
          }
        }
        const url = isLoginMode.value ? `${BASE_URL$b}/api/users/login/` : `${BASE_URL$b}/api/users/register/`;
        uni.request({
          url,
          method: "POST",
          data: formData,
          // 把前端绑定的表单数据打包发给后端 (这里只包含了 username, email, password)
          success: (res) => {
            if (res.statusCode === 200 || res.statusCode === 201) {
              if (isLoginMode.value) {
                uni.showToast({ title: "登录成功！", icon: "success" });
                uni.setStorageSync("userInfo", res.data);
                setTimeout(() => {
                  uni.switchTab({ url: "/pages/index/index" });
                }, 1e3);
              } else {
                uni.showToast({ title: "注册成功，快去登录吧", icon: "success" });
                isLoginMode.value = true;
                formData.password = "";
                confirmPassword.value = "";
              }
            } else {
              uni.showToast({ title: res.data.error || "操作失败，请重试", icon: "none" });
            }
          },
          fail: (err) => {
            formatAppLog("error", "at pages/login/login.vue:172", "网络请求失败", err);
            uni.showToast({ title: "网络异常，请检查服务器", icon: "none" });
          }
        });
      };
      const __returned__ = { BASE_URL: BASE_URL$b, isLoginMode, formData, confirmPassword, toggleMode, handleSubmit, ref: vue.ref, reactive: vue.reactive };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$b(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "login-container" }, [
      vue.createElementVNode("view", { class: "header" }, [
        vue.createElementVNode(
          "text",
          { class: "title" },
          vue.toDisplayString($setup.isLoginMode ? "欢迎回来" : "创建专属账号"),
          1
          /* TEXT */
        ),
        vue.createElementVNode(
          "text",
          { class: "subtitle" },
          vue.toDisplayString($setup.isLoginMode ? "登录您的品牌专属衣橱" : "加入我们，体验 AI 智能穿搭"),
          1
          /* TEXT */
        )
      ]),
      vue.createElementVNode("view", { class: "form-box" }, [
        vue.createElementVNode("view", { class: "input-group" }, [
          vue.createElementVNode("text", { class: "icon" }),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input",
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.formData.username = $event),
              placeholder: "请输入用户名",
              "placeholder-class": "placeholder-style"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.username]
          ])
        ]),
        !$setup.isLoginMode ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "input-group"
        }, [
          vue.createElementVNode("text", { class: "icon" }, "✉️"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input",
              "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $setup.formData.email = $event),
              placeholder: "请输入邮箱地址",
              "placeholder-class": "placeholder-style"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.email]
          ])
        ])) : vue.createCommentVNode("v-if", true),
        vue.createElementVNode("view", { class: "input-group" }, [
          vue.createElementVNode("text", { class: "icon" }),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input",
              type: "password",
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $setup.formData.password = $event),
              placeholder: "请输入密码",
              "placeholder-class": "placeholder-style"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.password]
          ])
        ]),
        !$setup.isLoginMode ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "input-group"
        }, [
          vue.createElementVNode("text", { class: "icon" }),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input",
              type: "password",
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => $setup.confirmPassword = $event),
              placeholder: "请再次确认密码",
              "placeholder-class": "placeholder-style"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.confirmPassword]
          ])
        ])) : vue.createCommentVNode("v-if", true)
      ]),
      vue.createElementVNode(
        "button",
        {
          class: "submit-btn",
          onClick: $setup.handleSubmit
        },
        vue.toDisplayString($setup.isLoginMode ? "立即登录" : "同意协议并注册"),
        1
        /* TEXT */
      ),
      vue.createElementVNode("view", { class: "switch-mode" }, [
        vue.createElementVNode(
          "text",
          { class: "gray-text" },
          vue.toDisplayString($setup.isLoginMode ? "还没有账号？" : "已有账号？"),
          1
          /* TEXT */
        ),
        vue.createElementVNode(
          "text",
          {
            class: "highlight-text",
            onClick: $setup.toggleMode
          },
          vue.toDisplayString($setup.isLoginMode ? "去注册" : "去登录"),
          1
          /* TEXT */
        )
      ])
    ]);
  }
  const PagesLoginLogin = /* @__PURE__ */ _export_sfc(_sfc_main$c, [["render", _sfc_render$b], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/login/login.vue"]]);
  const BASE_URL$a = "http://10.0.2.2:8000";
  const _sfc_main$b = {
    __name: "detail",
    setup(__props, { expose: __expose }) {
      __expose();
      const product = vue.ref({});
      const swiperCurrent = vue.ref(0);
      const selectedColor = vue.ref("");
      const selectedSize = vue.ref("");
      const isFavorited = vue.ref(false);
      const reviewList = vue.ref([]);
      const computedColors = vue.computed(() => {
        if (!product.value.available_colors)
          return [];
        return product.value.available_colors.split(",").map((item) => item.trim());
      });
      const computedSizes = vue.computed(() => {
        if (!product.value.available_sizes)
          return [];
        return product.value.available_sizes.split(",").map((item) => item.trim());
      });
      onShow(() => {
        const currentProduct = uni.getStorageSync("currentProduct");
        if (currentProduct) {
          product.value = currentProduct;
          if (computedColors.value.length > 0)
            selectedColor.value = computedColors.value[0];
          if (computedSizes.value.length > 0)
            selectedSize.value = computedSizes.value[0];
          swiperCurrent.value = 0;
          checkFavoriteStatus();
          fetchReviews(product.value.id);
        }
      });
      const fetchReviews = (productId) => {
        uni.request({
          url: `${BASE_URL$a}/api/reviews/?product_id=${productId}`,
          method: "GET",
          success: (res) => {
            if (res.statusCode === 200) {
              reviewList.value = res.data;
            }
          }
        });
      };
      const renderStars = (rating) => {
        return "⭐".repeat(rating);
      };
      const checkFavoriteStatus = () => {
        const userInfo = uni.getStorageSync("userInfo");
        if (!userInfo) {
          isFavorited.value = false;
          return;
        }
        uni.request({
          url: `${BASE_URL$a}/api/favorites/?user_id=${userInfo.user_id}`,
          method: "GET",
          success: (res) => {
            if (res.statusCode === 200) {
              const hasFavorited = res.data.some((item) => item.id === product.value.id);
              isFavorited.value = hasFavorited;
            }
          }
        });
      };
      const formatImageUrl = (path) => {
        if (!path)
          return "";
        if (path.startsWith("http"))
          return path;
        return BASE_URL$a + path;
      };
      const goHome = () => {
        uni.switchTab({ url: "/pages/index/index" });
      };
      const toggleFavorite = () => {
        const userInfo = uni.getStorageSync("userInfo");
        if (!userInfo) {
          uni.showToast({ title: "请先登录", icon: "none" });
          return;
        }
        uni.request({
          url: `${BASE_URL$a}/api/behavior/`,
          method: "POST",
          data: {
            user_id: userInfo.user_id,
            product_id: product.value.id,
            action_type: 2
          },
          success: (res) => {
            if (res.statusCode === 200) {
              isFavorited.value = !isFavorited.value;
              uni.showToast({
                title: isFavorited.value ? "收藏成功，AI将增加此类推荐" : "已取消收藏",
                icon: "none"
              });
            }
          }
        });
      };
      const selectColor = (color) => {
        selectedColor.value = color;
        if (product.value.images && product.value.images.length > 0) {
          const targetIndex = product.value.images.findIndex((img) => img.color_mark === color);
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
          uni.showToast({ title: "请先选择颜色", icon: "none" });
          return;
        }
        if (computedSizes.value.length > 0 && !selectedSize.value) {
          uni.showToast({ title: "请先选择尺码", icon: "none" });
          return;
        }
        recordBehavior(actionType);
      };
      const recordBehavior = (actionType) => {
        const userInfo = uni.getStorageSync("userInfo");
        if (!userInfo) {
          uni.showToast({ title: "请先登录", icon: "none" });
          uni.navigateTo({ url: "/pages/login/login" });
          return;
        }
        if (actionType === 4) {
          const buyItem = {
            ...product.value,
            selected_color: selectedColor.value,
            selected_size: selectedSize.value
          };
          uni.setStorageSync("checkoutItems", [buyItem]);
          uni.navigateTo({ url: "/pages/checkout/checkout" });
          return;
        }
        uni.request({
          url: `${BASE_URL$a}/api/behavior/`,
          method: "POST",
          data: {
            user_id: userInfo.user_id,
            product_id: product.value.id,
            action_type: actionType
          }
        });
        if (actionType === 3) {
          uni.showLoading({ title: "正在加入..." });
          uni.request({
            url: `${BASE_URL$a}/api/cart/`,
            method: "POST",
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
                uni.showToast({ title: "加入购物车成功", icon: "success" });
              } else {
                uni.showToast({ title: "加入失败", icon: "none" });
              }
            }
          });
        }
      };
      const __returned__ = { BASE_URL: BASE_URL$a, product, swiperCurrent, selectedColor, selectedSize, isFavorited, reviewList, computedColors, computedSizes, fetchReviews, renderStars, checkFavoriteStatus, formatImageUrl, goHome, toggleFavorite, selectColor, onSwiperChange, selectSize, handleAction, recordBehavior, ref: vue.ref, computed: vue.computed, get onShow() {
        return onShow;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$a(_ctx, _cache, $props, $setup, $data, $options) {
    return $setup.product.id ? (vue.openBlock(), vue.createElementBlock("view", {
      key: 0,
      class: "container"
    }, [
      vue.createElementVNode("swiper", {
        class: "image-swiper",
        circular: "",
        "indicator-dots": "",
        "indicator-active-color": "#ff4d4f",
        current: $setup.swiperCurrent,
        onChange: $setup.onSwiperChange
      }, [
        vue.createElementVNode("swiper-item", null, [
          vue.createElementVNode("image", {
            class: "swiper-image",
            src: $setup.formatImageUrl($setup.product.image),
            mode: "aspectFill"
          }, null, 8, ["src"])
        ]),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($setup.product.images, (imgObj, index) => {
            return vue.openBlock(), vue.createElementBlock("swiper-item", { key: index }, [
              vue.createElementVNode("image", {
                class: "swiper-image",
                src: $setup.formatImageUrl(imgObj.image),
                mode: "aspectFill"
              }, null, 8, ["src"])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ], 40, ["current"]),
      vue.createElementVNode("view", { class: "info-box" }, [
        vue.createElementVNode("view", { class: "price-row" }, [
          vue.createElementVNode("text", { class: "price-symbol" }, "￥"),
          vue.createElementVNode(
            "text",
            { class: "price" },
            vue.toDisplayString($setup.product.price),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode(
          "text",
          { class: "title" },
          vue.toDisplayString($setup.product.name),
          1
          /* TEXT */
        ),
        vue.createElementVNode(
          "text",
          { class: "desc" },
          vue.toDisplayString($setup.product.description),
          1
          /* TEXT */
        )
      ]),
      vue.createElementVNode("view", { class: "sku-box" }, [
        $setup.computedColors.length > 0 ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "sku-section"
        }, [
          vue.createElementVNode("text", { class: "sku-title" }, "颜色"),
          vue.createElementVNode("view", { class: "sku-list" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($setup.computedColors, (color, index) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  class: vue.normalizeClass(["sku-item", { "sku-active": $setup.selectedColor === color }]),
                  key: index,
                  onClick: ($event) => $setup.selectColor(color)
                }, vue.toDisplayString(color), 11, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])) : vue.createCommentVNode("v-if", true),
        $setup.computedSizes.length > 0 ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "sku-section"
        }, [
          vue.createElementVNode("text", { class: "sku-title" }, "尺码"),
          vue.createElementVNode("view", { class: "sku-list" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($setup.computedSizes, (size, index) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  class: vue.normalizeClass(["sku-item", { "sku-active": $setup.selectedSize === size }]),
                  key: index,
                  onClick: ($event) => $setup.selectSize(size)
                }, vue.toDisplayString(size), 11, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])) : vue.createCommentVNode("v-if", true)
      ]),
      vue.createElementVNode("view", { class: "review-section" }, [
        vue.createElementVNode("view", { class: "review-header" }, [
          vue.createElementVNode(
            "text",
            { class: "review-title" },
            "宝贝评价 (" + vue.toDisplayString($setup.reviewList.length) + ")",
            1
            /* TEXT */
          ),
          $setup.reviewList.length > 0 ? (vue.openBlock(), vue.createElementBlock("text", {
            key: 0,
            class: "review-more"
          }, "查看全部 >")) : vue.createCommentVNode("v-if", true)
        ]),
        $setup.reviewList.length === 0 ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "review-empty"
        }, " 暂无评价，快来成为第一个写下买家秀的人吧~ ")) : (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "review-list"
        }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($setup.reviewList.slice(0, 3), (review, index) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "review-item",
                key: index
              }, [
                vue.createElementVNode("view", { class: "user-info" }, [
                  vue.createElementVNode(
                    "view",
                    { class: "avatar" },
                    vue.toDisplayString(review.username.charAt(0).toUpperCase()),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode("view", { class: "name-star" }, [
                    vue.createElementVNode(
                      "text",
                      { class: "username" },
                      vue.toDisplayString(review.username),
                      1
                      /* TEXT */
                    ),
                    vue.createElementVNode(
                      "text",
                      { class: "stars" },
                      vue.toDisplayString($setup.renderStars(review.rating)),
                      1
                      /* TEXT */
                    )
                  ]),
                  vue.createElementVNode(
                    "text",
                    { class: "time" },
                    vue.toDisplayString(review.created_at.substring(0, 10)),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode(
                  "text",
                  { class: "review-content" },
                  vue.toDisplayString(review.content),
                  1
                  /* TEXT */
                ),
                review.image_url ? (vue.openBlock(), vue.createElementBlock("image", {
                  key: 0,
                  class: "review-img",
                  src: $setup.formatImageUrl(review.image_url),
                  mode: "aspectFill"
                }, null, 8, ["src"])) : vue.createCommentVNode("v-if", true)
              ]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]))
      ]),
      vue.createElementVNode("view", { class: "safe-bottom-area" }),
      vue.createElementVNode("view", { class: "bottom-bar" }, [
        vue.createElementVNode("view", { class: "icon-group" }, [
          vue.createElementVNode("view", {
            class: "icon-btn",
            onClick: $setup.goHome
          }, [
            vue.createElementVNode("text", { class: "icon-text" }, "🏠 首页")
          ]),
          vue.createElementVNode("view", {
            class: "icon-btn",
            onClick: $setup.toggleFavorite
          }, [
            vue.createElementVNode(
              "text",
              {
                class: "icon-text",
                style: vue.normalizeStyle({ color: $setup.isFavorited ? "#ff4d4f" : "#666" })
              },
              vue.toDisplayString($setup.isFavorited ? "❤️ 已收藏" : "🤍 收藏"),
              5
              /* TEXT, STYLE */
            )
          ])
        ]),
        vue.createElementVNode("view", { class: "btn-group" }, [
          vue.createElementVNode("button", {
            class: "cart-btn",
            onClick: _cache[0] || (_cache[0] = ($event) => $setup.handleAction(3))
          }, "加入购物车"),
          vue.createElementVNode("button", {
            class: "buy-btn",
            onClick: _cache[1] || (_cache[1] = ($event) => $setup.handleAction(4))
          }, "立即购买")
        ])
      ])
    ])) : vue.createCommentVNode("v-if", true);
  }
  const PagesDetailDetail = /* @__PURE__ */ _export_sfc(_sfc_main$b, [["render", _sfc_render$a], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/detail/detail.vue"]]);
  const BASE_URL$9 = "http://10.0.2.2:8000";
  const _sfc_main$a = {
    __name: "cart",
    setup(__props, { expose: __expose }) {
      __expose();
      const cartList = vue.ref([]);
      onShow(() => {
        fetchCartList();
      });
      const fetchCartList = () => {
        const userInfo = uni.getStorageSync("userInfo");
        if (!userInfo)
          return;
        uni.showLoading({ title: "加载中" });
        uni.request({
          url: `${BASE_URL$9}/api/cart/?user_id=${userInfo.user_id}`,
          method: "GET",
          success: (res) => {
            uni.hideLoading();
            if (res.statusCode === 200) {
              cartList.value = res.data;
            }
          }
        });
      };
      const toggleCheck = (item) => {
        const newStatus = !item.is_checked;
        item.is_checked = newStatus;
        uni.request({
          url: `${BASE_URL$9}/api/cart/`,
          method: "PUT",
          data: { id: item.id, is_checked: newStatus }
        });
      };
      const isAllChecked = vue.computed(() => {
        return cartList.value.length > 0 && cartList.value.every((item) => item.is_checked);
      });
      const toggleAll = () => {
        const targetStatus = !isAllChecked.value;
        cartList.value.forEach((item) => {
          if (item.is_checked !== targetStatus) {
            item.is_checked = targetStatus;
            uni.request({
              url: `${BASE_URL$9}/api/cart/`,
              method: "PUT",
              data: { id: item.id, is_checked: targetStatus }
            });
          }
        });
      };
      const updateQuantity = (item, delta) => {
        const newQty = item.quantity + delta;
        if (newQty < 1)
          return;
        item.quantity = newQty;
        uni.request({
          url: `${BASE_URL$9}/api/cart/`,
          method: "PUT",
          data: { id: item.id, quantity: newQty }
        });
      };
      const deleteItem = (item) => {
        uni.showModal({
          title: "提示",
          content: "确定要移出购物车吗？",
          confirmColor: "#ff4d4f",
          success: (res) => {
            if (res.confirm) {
              uni.request({
                url: `${BASE_URL$9}/api/cart/?id=${item.id}`,
                method: "DELETE",
                success: (res2) => {
                  if (res2.statusCode === 200) {
                    fetchCartList();
                  }
                }
              });
            }
          }
        });
      };
      const totalPrice = vue.computed(() => {
        let total = 0;
        cartList.value.forEach((item) => {
          if (item.is_checked) {
            total += parseFloat(item.price) * item.quantity;
          }
        });
        return total.toFixed(2);
      });
      const checkedCount = vue.computed(() => {
        return cartList.value.filter((item) => item.is_checked).length;
      });
      const goToCheckout = () => {
        if (checkedCount.value === 0) {
          uni.showToast({ title: "请至少选择一件商品", icon: "none" });
          return;
        }
        const selectedItems = cartList.value.filter((item) => item.is_checked);
        const formattedItems = selectedItems.map((item) => ({
          id: item.product,
          name: item.product_name,
          image: item.product_image,
          price: item.price,
          selected_color: item.selected_color,
          selected_size: item.selected_size,
          quantity: item.quantity
          // 重点：把真实数量传过去
        }));
        uni.setStorageSync("checkoutItems", formattedItems);
        uni.navigateTo({ url: "/pages/checkout/checkout" });
      };
      const formatImageUrl = (path) => {
        if (!path)
          return "";
        if (path.startsWith("http"))
          return path;
        return BASE_URL$9 + path;
      };
      const __returned__ = { BASE_URL: BASE_URL$9, cartList, fetchCartList, toggleCheck, isAllChecked, toggleAll, updateQuantity, deleteItem, totalPrice, checkedCount, goToCheckout, formatImageUrl, ref: vue.ref, computed: vue.computed, get onShow() {
        return onShow;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$9(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      $setup.cartList.length === 0 ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "empty-cart"
      }, [
        vue.createElementVNode("text", { class: "empty-icon" }, "🛒"),
        vue.createElementVNode("text", { class: "empty-text" }, "购物车空空如也，快去挑点宝贝吧~")
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "cart-list"
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($setup.cartList, (item, index) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "cart-item",
              key: item.id
            }, [
              vue.createElementVNode("checkbox", {
                class: "checkbox",
                checked: item.is_checked,
                onClick: ($event) => $setup.toggleCheck(item),
                color: "#ff4d4f"
              }, null, 8, ["checked", "onClick"]),
              vue.createElementVNode("image", {
                class: "goods-img",
                src: $setup.formatImageUrl(item.product_image),
                mode: "aspectFill"
              }, null, 8, ["src"]),
              vue.createElementVNode("view", { class: "goods-info" }, [
                vue.createElementVNode("view", { class: "goods-top" }, [
                  vue.createElementVNode(
                    "text",
                    { class: "goods-name" },
                    vue.toDisplayString(item.product_name),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode("text", {
                    class: "delete-btn",
                    onClick: ($event) => $setup.deleteItem(item)
                  }, "🗑️", 8, ["onClick"])
                ]),
                vue.createElementVNode(
                  "text",
                  { class: "goods-sku" },
                  "颜色: " + vue.toDisplayString(item.selected_color || "默认") + " | 尺码: " + vue.toDisplayString(item.selected_size || "默认"),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("view", { class: "price-qty" }, [
                  vue.createElementVNode(
                    "text",
                    { class: "goods-price" },
                    "￥" + vue.toDisplayString(item.price),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode("view", { class: "stepper" }, [
                    vue.createElementVNode("text", {
                      class: vue.normalizeClass(["step-btn", { "disabled": item.quantity <= 1 }]),
                      onClick: ($event) => $setup.updateQuantity(item, -1)
                    }, "-", 10, ["onClick"]),
                    vue.createElementVNode(
                      "text",
                      { class: "step-val" },
                      vue.toDisplayString(item.quantity),
                      1
                      /* TEXT */
                    ),
                    vue.createElementVNode("text", {
                      class: "step-btn",
                      onClick: ($event) => $setup.updateQuantity(item, 1)
                    }, "+", 8, ["onClick"])
                  ])
                ])
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ])),
      vue.createElementVNode("view", { class: "safe-bottom" }),
      $setup.cartList.length > 0 ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 2,
        class: "bottom-bar"
      }, [
        vue.createElementVNode("label", {
          class: "select-all",
          onClick: $setup.toggleAll
        }, [
          vue.createElementVNode("checkbox", {
            checked: $setup.isAllChecked,
            color: "#ff4d4f"
          }, null, 8, ["checked"]),
          vue.createElementVNode("text", { class: "all-text" }, "全选")
        ]),
        vue.createElementVNode("view", { class: "total-box" }, [
          vue.createElementVNode("text", { class: "total-label" }, "合计："),
          vue.createElementVNode(
            "text",
            { class: "total-price" },
            "￥" + vue.toDisplayString($setup.totalPrice),
            1
            /* TEXT */
          ),
          vue.createElementVNode(
            "button",
            {
              class: vue.normalizeClass(["checkout-btn", { "btn-disabled": $setup.checkedCount === 0 }]),
              onClick: $setup.goToCheckout
            },
            " 去结算(" + vue.toDisplayString($setup.checkedCount) + ") ",
            3
            /* TEXT, CLASS */
          )
        ])
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesCartCart = /* @__PURE__ */ _export_sfc(_sfc_main$a, [["render", _sfc_render$9], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/cart/cart.vue"]]);
  const BASE_URL$8 = "http://10.0.2.2:8000";
  const _sfc_main$9 = {
    __name: "profile",
    setup(__props, { expose: __expose }) {
      __expose();
      const isVip = vue.ref(false);
      const currentUser = vue.ref({});
      const formData = vue.reactive({
        height: "",
        weight: "",
        style_preference: ""
      });
      const styleOptions = [
        { name: "极简风", value: "minimalist" },
        { name: "运动风", value: "sports" },
        { name: "商务风", value: "business" },
        { name: "街头风", value: "street" }
      ];
      onShow(() => {
        const userInfo = uni.getStorageSync("userInfo");
        if (!userInfo) {
          uni.navigateTo({ url: "/pages/login/login" });
        } else {
          currentUser.value = userInfo;
          const vipStatus = uni.getStorageSync("isVip_" + userInfo.user_id);
          if (vipStatus) {
            isVip.value = true;
          } else {
            isVip.value = false;
          }
        }
      });
      const selectStyle = (val) => {
        formData.style_preference = val;
      };
      const submitProfile = () => {
        if (!formData.height || !formData.weight || !formData.style_preference) {
          uni.showToast({ title: "请填写完整信息哦", icon: "none" });
          return;
        }
        uni.request({
          url: `${BASE_URL$8}/api/users/profile/update/`,
          method: "POST",
          data: {
            user_id: currentUser.value.user_id,
            height: formData.height,
            weight: formData.weight,
            style_preference: formData.style_preference
          },
          success: (res) => {
            if (res.statusCode === 200) {
              uni.showToast({ title: "VIP 解锁成功！", icon: "success" });
              isVip.value = true;
              uni.setStorageSync("isVip_" + currentUser.value.user_id, true);
              uni.setStorageSync("userProfile_" + currentUser.value.user_id, {
                height: formData.height,
                weight: formData.weight,
                style_preference: formData.style_preference
              });
            } else {
              uni.showToast({ title: "解锁失败", icon: "none" });
            }
          },
          fail: (err) => {
            formatAppLog("error", "at pages/profile/profile.vue:153", "网络请求失败", err);
            uni.showToast({ title: "网络异常", icon: "none" });
          }
        });
      };
      const goToHome = () => {
        uni.switchTab({ url: "/pages/index/index" });
      };
      const goToEdit = () => {
        uni.navigateTo({ url: "/pages/profile/profile-edit" });
      };
      const goToFavorites = () => {
        uni.navigateTo({ url: "/pages/favorites/favorites" });
      };
      const goToOrders = () => {
        uni.navigateTo({ url: "/pages/order-list/order-list" });
      };
      const handleLogout = () => {
        uni.showModal({
          title: "温馨提示",
          content: "确定要退出当前账号吗？",
          success: (res) => {
            if (res.confirm) {
              uni.removeStorageSync("userInfo");
              uni.showToast({ title: "已退出登录", icon: "success" });
              setTimeout(() => {
                uni.reLaunch({ url: "/pages/login/login" });
              }, 800);
            }
          }
        });
      };
      const goToChat = () => {
        uni.navigateTo({ url: "/pages/chat/chat" });
      };
      const __returned__ = { BASE_URL: BASE_URL$8, isVip, currentUser, formData, styleOptions, selectStyle, submitProfile, goToHome, goToEdit, goToFavorites, goToOrders, handleLogout, goToChat, ref: vue.ref, reactive: vue.reactive, get onShow() {
        return onShow;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$8(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "user-header" }, [
        vue.createElementVNode("image", {
          class: "avatar",
          src: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
          mode: "aspectFill"
        }),
        vue.createElementVNode(
          "text",
          { class: "nickname" },
          vue.toDisplayString($setup.currentUser.username || "未登录"),
          1
          /* TEXT */
        )
      ]),
      !$setup.isVip ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "vip-box"
      }, [
        vue.createElementVNode("view", { class: "vip-title" }, [
          vue.createElementVNode("text", { class: "title-main" }, "解锁专属 AI 衣橱 "),
          vue.createElementVNode("text", { class: "title-sub" }, "完善以下信息，为您精准推荐穿搭")
        ]),
        vue.createElementVNode("view", { class: "form-group" }, [
          vue.createElementVNode("text", { class: "label" }, "身高 (cm)"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input-box",
              type: "number",
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.formData.height = $event),
              placeholder: "请输入您的身高"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.height]
          ])
        ]),
        vue.createElementVNode("view", { class: "form-group" }, [
          vue.createElementVNode("text", { class: "label" }, "体重 (kg)"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input-box",
              type: "number",
              "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $setup.formData.weight = $event),
              placeholder: "请输入您的体重"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.weight]
          ])
        ]),
        vue.createElementVNode("view", { class: "form-group" }, [
          vue.createElementVNode("text", { class: "label" }, "日常偏好风格"),
          vue.createElementVNode("view", { class: "tags-container" }, [
            (vue.openBlock(), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($setup.styleOptions, (item, index) => {
                return vue.createElementVNode("view", {
                  class: vue.normalizeClass(["tag", { "tag-active": $setup.formData.style_preference === item.value }]),
                  key: index,
                  onClick: ($event) => $setup.selectStyle(item.value)
                }, vue.toDisplayString(item.name), 11, ["onClick"]);
              }),
              64
              /* STABLE_FRAGMENT */
            ))
          ])
        ]),
        vue.createElementVNode("button", {
          class: "submit-btn",
          onClick: $setup.submitProfile
        }, "一键解锁 VIP")
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "vip-box vip-active"
      }, [
        vue.createElementVNode("text", { class: "vip-welcome" }, "尊贵的 VIP 会员，您好！"),
        vue.createElementVNode("text", { class: "vip-desc" }, "您的专属 AI 衣橱已生成，快去首页看看吧。"),
        vue.createElementVNode("button", {
          class: "back-home-btn",
          onClick: $setup.goToHome
        }, "去逛逛")
      ])),
      vue.createElementVNode("button", {
        class: "logout-btn",
        onClick: $setup.handleLogout
      }, "退出登录"),
      vue.createElementVNode("view", { class: "menu-list" }, [
        $setup.isVip ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "menu-item",
          onClick: $setup.goToEdit
        }, [
          vue.createElementVNode("text", { class: "menu-label" }, "📝 修改偏好"),
          vue.createElementVNode("text", { class: "arrow" }, ">")
        ])) : vue.createCommentVNode("v-if", true),
        vue.createElementVNode("view", {
          class: "menu-item",
          onClick: $setup.goToOrders
        }, [
          vue.createElementVNode("text", { class: "menu-label" }, "📦 我的订单"),
          vue.createElementVNode("text", { class: "arrow" }, ">")
        ]),
        vue.createElementVNode("view", {
          class: "menu-item",
          onClick: $setup.goToFavorites
        }, [
          vue.createElementVNode("text", { class: "menu-label" }, "🌟 我的收藏"),
          vue.createElementVNode("text", { class: "arrow" }, ">")
        ]),
        vue.createElementVNode("view", {
          class: "menu-item",
          onClick: $setup.goToChat
        }, [
          vue.createElementVNode("text", { class: "menu-label" }, "🎧 联系在线客服"),
          vue.createElementVNode("text", { class: "arrow" }, ">")
        ])
      ])
    ]);
  }
  const PagesProfileProfile = /* @__PURE__ */ _export_sfc(_sfc_main$9, [["render", _sfc_render$8], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/profile/profile.vue"]]);
  const BASE_URL$7 = "http://10.0.2.2:8000";
  const _sfc_main$8 = {
    __name: "profile-edit",
    setup(__props, { expose: __expose }) {
      __expose();
      const currentUserId = vue.ref("");
      const formData = vue.reactive({
        height: "",
        weight: "",
        style_preference: ""
      });
      const styleOptions = [
        { name: "极简风", value: "minimalist" },
        { name: "运动风", value: "sports" },
        { name: "商务风", value: "business" },
        { name: "街头风", value: "street" }
      ];
      onLoad(() => {
        const userInfo = uni.getStorageSync("userInfo");
        if (userInfo) {
          currentUserId.value = userInfo.user_id;
          const savedProfile = uni.getStorageSync("userProfile_" + userInfo.user_id);
          if (savedProfile) {
            formData.height = savedProfile.height || "";
            formData.weight = savedProfile.weight || "";
            formData.style_preference = savedProfile.style_preference || "";
          }
        }
      });
      const selectStyle = (val) => {
        formData.style_preference = val;
      };
      const saveProfile = () => {
        if (!formData.height || !formData.weight || !formData.style_preference) {
          uni.showToast({ title: "请填写完整信息哦", icon: "none" });
          return;
        }
        uni.showLoading({ title: "保存中..." });
        uni.request({
          url: `${BASE_URL$7}/api/users/profile/update/`,
          method: "POST",
          data: {
            user_id: currentUserId.value,
            height: formData.height,
            weight: formData.weight,
            style_preference: formData.style_preference
          },
          success: (res) => {
            uni.hideLoading();
            if (res.statusCode === 200) {
              uni.setStorageSync("userProfile_" + currentUserId.value, {
                height: formData.height,
                weight: formData.weight,
                style_preference: formData.style_preference
              });
              uni.showToast({ title: "修改成功", icon: "success" });
              setTimeout(() => {
                uni.navigateBack();
              }, 1e3);
            } else {
              uni.showToast({ title: "修改失败", icon: "none" });
            }
          },
          fail: () => {
            uni.hideLoading();
            uni.showToast({ title: "网络异常", icon: "none" });
          }
        });
      };
      const __returned__ = { BASE_URL: BASE_URL$7, currentUserId, formData, styleOptions, selectStyle, saveProfile, reactive: vue.reactive, ref: vue.ref, get onLoad() {
        return onLoad;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$7(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "edit-box" }, [
        vue.createElementVNode("view", { class: "form-group" }, [
          vue.createElementVNode("text", { class: "label" }, "身高 (cm)"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input-box",
              type: "number",
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.formData.height = $event),
              placeholder: "请输入您的身高"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.height]
          ])
        ]),
        vue.createElementVNode("view", { class: "form-group" }, [
          vue.createElementVNode("text", { class: "label" }, "体重 (kg)"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input-box",
              type: "number",
              "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $setup.formData.weight = $event),
              placeholder: "请输入您的体重"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.weight]
          ])
        ]),
        vue.createElementVNode("view", { class: "form-group" }, [
          vue.createElementVNode("text", { class: "label" }, "日常偏好风格"),
          vue.createElementVNode("view", { class: "tags-container" }, [
            (vue.openBlock(), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($setup.styleOptions, (item, index) => {
                return vue.createElementVNode("view", {
                  class: vue.normalizeClass(["tag", { "tag-active": $setup.formData.style_preference === item.value }]),
                  key: index,
                  onClick: ($event) => $setup.selectStyle(item.value)
                }, vue.toDisplayString(item.name), 11, ["onClick"]);
              }),
              64
              /* STABLE_FRAGMENT */
            ))
          ])
        ]),
        vue.createElementVNode("button", {
          class: "submit-btn",
          onClick: $setup.saveProfile
        }, "保存修改")
      ])
    ]);
  }
  const PagesProfileProfileEdit = /* @__PURE__ */ _export_sfc(_sfc_main$8, [["render", _sfc_render$7], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/profile/profile-edit.vue"]]);
  const BASE_URL$6 = "http://10.0.2.2:8000";
  const _sfc_main$7 = {
    __name: "favorites",
    setup(__props, { expose: __expose }) {
      __expose();
      const favoritesList = vue.ref([]);
      onShow(() => {
        fetchFavorites();
      });
      const fetchFavorites = () => {
        const userInfo = uni.getStorageSync("userInfo");
        if (!userInfo)
          return;
        uni.showLoading({ title: "加载中..." });
        uni.request({
          url: `${BASE_URL$6}/api/favorites/?user_id=${userInfo.user_id}`,
          method: "GET",
          success: (res) => {
            uni.hideLoading();
            if (res.statusCode === 200) {
              favoritesList.value = res.data;
            }
          }
        });
      };
      const goToDetail = (item) => {
        uni.setStorageSync("currentProduct", item);
        uni.navigateTo({ url: "/pages/detail/detail" });
      };
      const removeFavorite = (item, index) => {
        const userInfo = uni.getStorageSync("userInfo");
        uni.showModal({
          title: "温馨提示",
          content: "确定不再喜欢这件商品了吗？",
          confirmColor: "#ff4d4f",
          success: (res) => {
            if (res.confirm) {
              favoritesList.value.splice(index, 1);
              uni.request({
                url: `${BASE_URL$6}/api/favorites/?user_id=${userInfo.user_id}&product_id=${item.id}`,
                method: "DELETE",
                success: (delRes) => {
                  if (delRes.statusCode === 200) {
                    uni.showToast({ title: "已取消收藏", icon: "success" });
                  } else {
                    uni.showToast({ title: "操作失败，请重试", icon: "none" });
                  }
                }
              });
            }
          }
        });
      };
      const formatImageUrl = (path) => {
        if (!path)
          return "";
        if (path.startsWith("http"))
          return path;
        return BASE_URL$6 + path;
      };
      const __returned__ = { BASE_URL: BASE_URL$6, favoritesList, fetchFavorites, goToDetail, removeFavorite, formatImageUrl, ref: vue.ref, get onShow() {
        return onShow;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$6(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      $setup.favoritesList.length === 0 ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "empty-box"
      }, [
        vue.createElementVNode("text", { class: "empty-icon" }, "🌟"),
        vue.createElementVNode("text", { class: "empty-text" }, "您还没有收藏任何商品哦~")
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "waterfall"
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($setup.favoritesList, (item, index) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "product-card",
              key: item.id,
              onClick: ($event) => $setup.goToDetail(item)
            }, [
              vue.createElementVNode("view", { class: "img-box" }, [
                vue.createElementVNode("image", {
                  class: "product-img",
                  src: $setup.formatImageUrl(item.image),
                  mode: "aspectFill"
                }, null, 8, ["src"]),
                vue.createElementVNode("view", {
                  class: "delete-btn",
                  onClick: vue.withModifiers(($event) => $setup.removeFavorite(item, index), ["stop"])
                }, [
                  vue.createElementVNode("text", { class: "delete-icon" }, "×")
                ], 8, ["onClick"])
              ]),
              vue.createElementVNode("view", { class: "product-info" }, [
                vue.createElementVNode(
                  "text",
                  { class: "product-name" },
                  vue.toDisplayString(item.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "product-price" },
                  "￥" + vue.toDisplayString(item.price),
                  1
                  /* TEXT */
                )
              ])
            ], 8, ["onClick"]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]))
    ]);
  }
  const PagesFavoritesFavorites = /* @__PURE__ */ _export_sfc(_sfc_main$7, [["render", _sfc_render$6], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/favorites/favorites.vue"]]);
  const BASE_URL$5 = "http://10.0.2.2:8000";
  const _sfc_main$6 = {
    __name: "checkout",
    setup(__props, { expose: __expose }) {
      __expose();
      const checkoutItems = vue.ref([]);
      const currentAddress = vue.ref(null);
      const totalAmount = vue.computed(() => {
        let total = 0;
        checkoutItems.value.forEach((item) => {
          total += parseFloat(item.price) * (item.quantity || 1);
        });
        return total.toFixed(2);
      });
      onShow(() => {
        const items = uni.getStorageSync("checkoutItems");
        if (items)
          checkoutItems.value = items;
        const selected = uni.getStorageSync("selectedAddress");
        if (selected) {
          currentAddress.value = selected;
        } else {
          fetchAddress();
        }
      });
      const fetchAddress = () => {
        const userInfo = uni.getStorageSync("userInfo");
        uni.request({
          url: `${BASE_URL$5}/api/address/?user_id=${userInfo.user_id}`,
          method: "GET",
          success: (res) => {
            if (res.statusCode === 200) {
              if (res.data.length > 0) {
                currentAddress.value = res.data[0];
              } else {
                currentAddress.value = null;
              }
            }
          }
        });
      };
      const formatImageUrl = (path) => {
        if (!path)
          return "";
        if (path.startsWith("http"))
          return path;
        return BASE_URL$5 + path;
      };
      const goToAddAddress = () => {
        uni.navigateTo({ url: "/pages/address/address" });
      };
      const goToAddressList = () => {
        uni.navigateTo({ url: "/pages/address/address-list" });
      };
      const submitOrder = () => {
        if (!currentAddress.value) {
          uni.showToast({ title: "请先添加地址", icon: "none" });
          return;
        }
        const userInfo = uni.getStorageSync("userInfo");
        const orderItems = checkoutItems.value.map((item) => ({
          product_id: item.id,
          price: item.price,
          // 动态获取数量，如果没有传默认是 1
          quantity: item.quantity || 1,
          selected_color: item.selected_color,
          selected_size: item.selected_size
        }));
        uni.showLoading({ title: "订单生成中...", mask: true });
        uni.request({
          url: `${BASE_URL$5}/api/orders/`,
          method: "POST",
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
              uni.removeStorageSync("checkoutItems");
              showPaymentModal(orderSn);
            } else {
              uni.showToast({ title: "创单失败，请重试", icon: "none" });
            }
          }
        });
      };
      const showPaymentModal = (orderSn) => {
        uni.showModal({
          title: "模拟收银台",
          content: `需支付 ￥${totalAmount.value} 元
订单号：${orderSn}`,
          confirmText: "确认支付",
          cancelText: "稍后支付",
          confirmColor: "#07c160",
          success: (res) => {
            if (res.confirm) {
              executePayment(orderSn);
            } else {
              uni.showToast({ title: "已取消支付", icon: "none" });
              setTimeout(() => {
                uni.navigateTo({ url: "/pages/order-list/order-list" });
              }, 1e3);
            }
          }
        });
      };
      const executePayment = (orderSn) => {
        uni.showLoading({ title: "支付处理中..." });
        uni.request({
          url: `${BASE_URL$5}/api/pay/`,
          method: "POST",
          data: { order_sn: orderSn },
          success: (res) => {
            uni.hideLoading();
            if (res.statusCode === 200) {
              uni.showToast({ title: "支付成功！", icon: "success" });
              setTimeout(() => {
                uni.navigateTo({ url: "/pages/order-list/order-list" });
              }, 1500);
            }
          }
        });
      };
      const __returned__ = { BASE_URL: BASE_URL$5, checkoutItems, currentAddress, totalAmount, fetchAddress, formatImageUrl, goToAddAddress, goToAddressList, submitOrder, showPaymentModal, executePayment, ref: vue.ref, computed: vue.computed, get onShow() {
        return onShow;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$5(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "address-box" }, [
        $setup.currentAddress ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "address-info",
          onClick: $setup.goToAddressList
        }, [
          vue.createElementVNode("text", { class: "location-icon" }, "📍"),
          vue.createElementVNode("view", { class: "info-content" }, [
            vue.createElementVNode(
              "text",
              { class: "user-detail" },
              vue.toDisplayString($setup.currentAddress.receiver_name) + " " + vue.toDisplayString($setup.currentAddress.phone_number),
              1
              /* TEXT */
            ),
            vue.createElementVNode(
              "text",
              { class: "address-detail" },
              vue.toDisplayString($setup.currentAddress.province) + vue.toDisplayString($setup.currentAddress.city) + vue.toDisplayString($setup.currentAddress.district) + vue.toDisplayString($setup.currentAddress.detail_address),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("text", { class: "arrow-right" }, ">")
        ])) : (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "address-empty",
          onClick: $setup.goToAddAddress
        }, [
          vue.createElementVNode("view", { class: "add-btn" }, [
            vue.createElementVNode("text", { class: "add-icon" }, "+"),
            vue.createElementVNode("text", { class: "add-text" }, "新增收货地址")
          ])
        ]))
      ]),
      vue.createElementVNode("view", { class: "goods-box" }, [
        vue.createElementVNode("text", { class: "box-title" }, "商品清单"),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($setup.checkoutItems, (item, index) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "goods-item",
              key: index
            }, [
              vue.createElementVNode("image", {
                class: "goods-img",
                src: $setup.formatImageUrl(item.image),
                mode: "aspectFill"
              }, null, 8, ["src"]),
              vue.createElementVNode("view", { class: "goods-info" }, [
                vue.createElementVNode(
                  "text",
                  { class: "goods-name" },
                  vue.toDisplayString(item.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "goods-sku" },
                  "颜色: " + vue.toDisplayString(item.selected_color) + " | 尺码: " + vue.toDisplayString(item.selected_size),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("view", { class: "price-row" }, [
                  vue.createElementVNode(
                    "text",
                    { class: "goods-price" },
                    "￥" + vue.toDisplayString(item.price),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode("text", { class: "goods-num" }, "x1")
                ])
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "safe-bottom" }),
      vue.createElementVNode("view", { class: "bottom-bar" }, [
        vue.createElementVNode("view", { class: "total-box" }, [
          vue.createElementVNode("text", { class: "total-label" }, "合计："),
          vue.createElementVNode(
            "text",
            { class: "total-price" },
            "￥" + vue.toDisplayString($setup.totalAmount),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode(
          "button",
          {
            class: vue.normalizeClass(["submit-btn", { "btn-disabled": !$setup.currentAddress }]),
            onClick: $setup.submitOrder
          },
          "提交订单",
          2
          /* CLASS */
        )
      ])
    ]);
  }
  const PagesCheckoutCheckout = /* @__PURE__ */ _export_sfc(_sfc_main$6, [["render", _sfc_render$5], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/checkout/checkout.vue"]]);
  const BASE_URL$4 = "http://10.0.2.2:8000";
  const _sfc_main$5 = {
    __name: "address",
    setup(__props, { expose: __expose }) {
      __expose();
      const formData = vue.reactive({
        receiver_name: "",
        phone_number: "",
        province: "",
        city: "",
        district: "",
        detail_address: ""
      });
      const saveAddress = () => {
        if (!formData.receiver_name || !formData.phone_number || !formData.province || !formData.detail_address) {
          uni.showToast({ title: "请将必填信息填写完整", icon: "none" });
          return;
        }
        if (formData.phone_number.length !== 11) {
          uni.showToast({ title: "手机号格式不正确", icon: "none" });
          return;
        }
        const userInfo = uni.getStorageSync("userInfo");
        if (!userInfo) {
          uni.showToast({ title: "请先登录", icon: "none" });
          return;
        }
        uni.showLoading({ title: "保存中..." });
        uni.request({
          url: `${BASE_URL$4}/api/address/`,
          method: "POST",
          data: {
            user: userInfo.user_id || userInfo.id,
            // 做了个双保险，防止取不到用户ID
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
              uni.showToast({ title: "地址保存成功", icon: "success" });
              setTimeout(() => {
                uni.navigateBack();
              }, 1e3);
            } else {
              formatAppLog("error", "at pages/address/address.vue:92", "后端真实报错:", res.data);
              uni.showModal({
                title: "发现 Bug！后端说：",
                content: JSON.stringify(res.data),
                showCancel: false
              });
            }
          },
          fail: (err) => {
            uni.hideLoading();
            uni.showToast({ title: "网络彻底断开，请检查 Django 是否运行", icon: "none" });
          }
        });
      };
      const __returned__ = { BASE_URL: BASE_URL$4, formData, saveAddress, reactive: vue.reactive };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$4(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "form-box" }, [
        vue.createElementVNode("view", { class: "form-item" }, [
          vue.createElementVNode("text", { class: "label" }, "收件人"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input",
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.formData.receiver_name = $event),
              placeholder: "请填写收件人姓名",
              "placeholder-class": "ph-color"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.receiver_name]
          ])
        ]),
        vue.createElementVNode("view", { class: "form-item" }, [
          vue.createElementVNode("text", { class: "label" }, "手机号码"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input",
              type: "number",
              maxlength: "11",
              "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $setup.formData.phone_number = $event),
              placeholder: "请填写收件人手机号",
              "placeholder-class": "ph-color"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.phone_number]
          ])
        ]),
        vue.createElementVNode("view", { class: "form-item" }, [
          vue.createElementVNode("text", { class: "label" }, "省份"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input",
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $setup.formData.province = $event),
              placeholder: "例如：四川省",
              "placeholder-class": "ph-color"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.province]
          ])
        ]),
        vue.createElementVNode("view", { class: "form-item" }, [
          vue.createElementVNode("text", { class: "label" }, "城市"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input",
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => $setup.formData.city = $event),
              placeholder: "例如：绵阳市",
              "placeholder-class": "ph-color"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.city]
          ])
        ]),
        vue.createElementVNode("view", { class: "form-item" }, [
          vue.createElementVNode("text", { class: "label" }, "区县"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "input",
              "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => $setup.formData.district = $event),
              placeholder: "例如：涪城区",
              "placeholder-class": "ph-color"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.district]
          ])
        ]),
        vue.createElementVNode("view", { class: "form-item align-top" }, [
          vue.createElementVNode("text", { class: "label" }, "详细地址"),
          vue.withDirectives(vue.createElementVNode(
            "textarea",
            {
              class: "textarea",
              "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => $setup.formData.detail_address = $event),
              placeholder: "街道门牌、楼层房间号等信息",
              "placeholder-class": "ph-color"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.formData.detail_address]
          ])
        ])
      ]),
      vue.createElementVNode("view", { class: "btn-box" }, [
        vue.createElementVNode("button", {
          class: "save-btn",
          onClick: $setup.saveAddress
        }, "保存并使用")
      ])
    ]);
  }
  const PagesAddressAddress = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["render", _sfc_render$4], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/address/address.vue"]]);
  const BASE_URL$3 = "http://10.0.2.2:8000";
  const _sfc_main$4 = {
    __name: "order-list",
    setup(__props, { expose: __expose }) {
      __expose();
      const orderList = vue.ref([]);
      onShow(() => {
        fetchOrders();
      });
      const fetchOrders = () => {
        const userInfo = uni.getStorageSync("userInfo");
        if (!userInfo)
          return;
        uni.showLoading({ title: "加载中..." });
        uni.request({
          url: `${BASE_URL$3}/api/orders/?user_id=${userInfo.user_id}`,
          method: "GET",
          success: (res) => {
            uni.hideLoading();
            if (res.statusCode === 200) {
              orderList.value = res.data;
            }
          }
        });
      };
      const formatImageUrl = (path) => {
        if (!path)
          return "";
        if (path.startsWith("http"))
          return path;
        return BASE_URL$3 + path;
      };
      const getStatusText = (status) => {
        const statusMap = { 1: "待支付", 2: "待发货", 3: "已发货", 4: "已完成", 5: "已取消" };
        return statusMap[status] || "未知状态";
      };
      const formatDate = (dateString) => {
        if (!dateString)
          return "";
        const date = new Date(dateString);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
      };
      const handleCancelOrder = (orderSn) => {
        uni.showModal({
          title: "温馨提示",
          content: "您确定要取消这个订单吗？",
          confirmColor: "#ff4d4f",
          success: (res) => {
            if (res.confirm) {
              uni.showLoading({ title: "取消中..." });
              uni.request({
                url: `${BASE_URL$3}/api/orders/`,
                method: "PUT",
                data: {
                  order_sn: orderSn,
                  action: "cancel"
                },
                success: (res2) => {
                  uni.hideLoading();
                  if (res2.statusCode === 200) {
                    uni.showToast({ title: "订单已取消", icon: "success" });
                    fetchOrders();
                  } else {
                    uni.showToast({ title: res2.data.error || "取消失败", icon: "none" });
                  }
                },
                fail: () => {
                  uni.hideLoading();
                  uni.showToast({ title: "网络异常", icon: "none" });
                }
              });
            }
          }
        });
      };
      const rePay = (order) => {
        uni.showModal({
          title: "模拟收银台",
          content: `需支付 ￥${order.total_amount} 元
订单号：${order.order_sn}`,
          confirmText: "确认支付",
          cancelText: "取消",
          confirmColor: "#07c160",
          success: (res) => {
            if (res.confirm) {
              uni.showLoading({ title: "支付处理中..." });
              uni.request({
                url: `${BASE_URL$3}/api/pay/`,
                method: "POST",
                data: { order_sn: order.order_sn },
                success: (payRes) => {
                  uni.hideLoading();
                  if (payRes.statusCode === 200) {
                    uni.showToast({ title: "支付成功！", icon: "success" });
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
          uni.showToast({ title: "商品数据异常，无法查看", icon: "none" });
          formatAppLog("log", "at pages/order-list/order-list.vue:168", "异常的商品数据：", item);
          return;
        }
        uni.showLoading({ title: "检查商品状态..." });
        uni.request({
          url: `${BASE_URL$3}/api/products/?id=${productId}`,
          method: "GET",
          success: (res) => {
            uni.hideLoading();
            if (res.statusCode === 200 && res.data && res.data.length > 0) {
              uni.setStorageSync("currentProduct", res.data[0]);
              uni.navigateTo({ url: "/pages/detail/detail" });
            } else {
              uni.showToast({ title: "抱歉，该商品已下架", icon: "none", duration: 2e3 });
            }
          },
          fail: () => {
            uni.hideLoading();
            uni.showToast({ title: "网络异常，请重试", icon: "none" });
          }
        });
      };
      const goToReview = (item) => {
        uni.setStorageSync("reviewProduct", {
          id: item.product || item.product_id,
          name: item.product_name,
          image: item.product_image
        });
        uni.navigateTo({ url: "/pages/review/review" });
      };
      const __returned__ = { BASE_URL: BASE_URL$3, orderList, fetchOrders, formatImageUrl, getStatusText, formatDate, handleCancelOrder, rePay, checkAndGoDetail, goToReview, ref: vue.ref, get onShow() {
        return onShow;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$3(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      $setup.orderList.length === 0 ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "empty-box"
      }, [
        vue.createElementVNode("text", { class: "empty-text" }, "您还没有下过订单哦~")
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "order-list"
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($setup.orderList, (order) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "order-card",
              key: order.id
            }, [
              vue.createElementVNode("view", { class: "order-header" }, [
                vue.createElementVNode(
                  "text",
                  { class: "order-sn" },
                  "订单号：" + vue.toDisplayString(order.order_sn),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["order-status", "status-" + order.status])
                  },
                  vue.toDisplayString($setup.getStatusText(order.status)),
                  3
                  /* TEXT, CLASS */
                )
              ]),
              vue.createElementVNode("view", { class: "order-items" }, [
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList(order.items, (item) => {
                    return vue.openBlock(), vue.createElementBlock("view", {
                      class: "goods-item",
                      key: item.id,
                      onClick: ($event) => $setup.checkAndGoDetail(item)
                    }, [
                      vue.createElementVNode("image", {
                        class: "goods-img",
                        src: $setup.formatImageUrl(item.product_image),
                        mode: "aspectFill"
                      }, null, 8, ["src"]),
                      vue.createElementVNode("view", { class: "goods-info" }, [
                        vue.createElementVNode(
                          "text",
                          { class: "goods-name" },
                          vue.toDisplayString(item.product_name),
                          1
                          /* TEXT */
                        ),
                        vue.createElementVNode(
                          "text",
                          { class: "goods-sku" },
                          "颜色: " + vue.toDisplayString(item.selected_color || "默认") + " | 尺码: " + vue.toDisplayString(item.selected_size || "默认"),
                          1
                          /* TEXT */
                        ),
                        vue.createElementVNode("view", { class: "price-qty" }, [
                          vue.createElementVNode(
                            "text",
                            { class: "goods-price" },
                            "￥" + vue.toDisplayString(item.price),
                            1
                            /* TEXT */
                          ),
                          vue.createElementVNode(
                            "text",
                            { class: "goods-qty" },
                            "x" + vue.toDisplayString(item.quantity),
                            1
                            /* TEXT */
                          )
                        ])
                      ])
                    ], 8, ["onClick"]);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ]),
              vue.createElementVNode("view", { class: "order-footer" }, [
                vue.createElementVNode("view", { class: "time-box" }, [
                  vue.createElementVNode(
                    "text",
                    { class: "order-time" },
                    vue.toDisplayString($setup.formatDate(order.created_at)),
                    1
                    /* TEXT */
                  ),
                  order.status === 1 ? (vue.openBlock(), vue.createElementBlock("text", {
                    key: 0,
                    class: "expire-tip"
                  }, " (30分钟未支付自动取消)")) : vue.createCommentVNode("v-if", true)
                ]),
                vue.createElementVNode("view", { class: "total-box" }, [
                  vue.createElementVNode("text", { class: "total-label" }, "实付款："),
                  vue.createElementVNode(
                    "text",
                    { class: "total-amount" },
                    "￥" + vue.toDisplayString(order.total_amount),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              vue.createElementVNode("view", { class: "action-box" }, [
                order.status === 1 || order.status === 2 ? (vue.openBlock(), vue.createElementBlock("button", {
                  key: 0,
                  class: "cancel-btn",
                  onClick: ($event) => $setup.handleCancelOrder(order.order_sn)
                }, "取消订单", 8, ["onClick"])) : vue.createCommentVNode("v-if", true),
                order.status === 1 ? (vue.openBlock(), vue.createElementBlock("button", {
                  key: 1,
                  class: "pay-btn",
                  onClick: ($event) => $setup.rePay(order)
                }, "立即付款", 8, ["onClick"])) : vue.createCommentVNode("v-if", true),
                order.status === 4 ? (vue.openBlock(), vue.createElementBlock("button", {
                  key: 2,
                  class: "review-btn",
                  onClick: ($event) => $setup.goToReview(order.items[0])
                }, "评价晒单", 8, ["onClick"])) : vue.createCommentVNode("v-if", true)
              ])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]))
    ]);
  }
  const PagesOrderListOrderList = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["render", _sfc_render$3], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/order-list/order-list.vue"]]);
  const BASE_URL$2 = "http://10.0.2.2:8000";
  const _sfc_main$3 = {
    __name: "address-list",
    setup(__props, { expose: __expose }) {
      __expose();
      const addressList = vue.ref([]);
      const selectedId = vue.ref(null);
      onShow(() => {
        fetchList();
        const selected = uni.getStorageSync("selectedAddress");
        if (selected) {
          selectedId.value = selected.id;
        }
      });
      const fetchList = () => {
        const userInfo = uni.getStorageSync("userInfo");
        uni.request({
          url: `${BASE_URL$2}/api/address/?user_id=${userInfo.user_id}`,
          method: "GET",
          success: (res) => {
            if (res.statusCode === 200) {
              addressList.value = res.data;
            }
          }
        });
      };
      const chooseAddress = (item) => {
        uni.setStorageSync("selectedAddress", item);
        uni.navigateBack();
      };
      const deleteAddress = (item) => {
        uni.showModal({
          title: "温馨提示",
          content: "确定要删除这条收货地址吗？",
          confirmColor: "#ff4d4f",
          success: (res) => {
            if (res.confirm) {
              uni.showLoading({ title: "删除中..." });
              uni.request({
                url: `${BASE_URL$2}/api/address/?id=${item.id}`,
                method: "DELETE",
                success: (delRes) => {
                  uni.hideLoading();
                  if (delRes.statusCode === 200) {
                    uni.showToast({ title: "已删除", icon: "success" });
                    if (selectedId.value === item.id) {
                      uni.removeStorageSync("selectedAddress");
                      selectedId.value = null;
                    }
                    fetchList();
                  }
                }
              });
            }
          }
        });
      };
      const goToAdd = () => {
        uni.navigateTo({ url: "/pages/address/address" });
      };
      const __returned__ = { BASE_URL: BASE_URL$2, addressList, selectedId, fetchList, chooseAddress, deleteAddress, goToAdd, ref: vue.ref, get onShow() {
        return onShow;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$2(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "address-list" }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($setup.addressList, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "address-item",
              key: item.id,
              onClick: ($event) => $setup.chooseAddress(item)
            }, [
              vue.createElementVNode("view", { class: "info" }, [
                vue.createElementVNode(
                  "text",
                  { class: "name-phone" },
                  vue.toDisplayString(item.receiver_name) + " " + vue.toDisplayString(item.phone_number),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "detail" },
                  vue.toDisplayString(item.province) + vue.toDisplayString(item.city) + vue.toDisplayString(item.district) + vue.toDisplayString(item.detail_address),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", { class: "action-box" }, [
                $setup.selectedId === item.id ? (vue.openBlock(), vue.createElementBlock("text", {
                  key: 0,
                  class: "check-icon"
                }, "✓")) : vue.createCommentVNode("v-if", true),
                vue.createElementVNode("view", {
                  class: "delete-btn",
                  onClick: vue.withModifiers(($event) => $setup.deleteAddress(item), ["stop"])
                }, [
                  vue.createElementVNode("text", { class: "delete-text" }, "删除")
                ], 8, ["onClick"])
              ])
            ], 8, ["onClick"]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "bottom-bar" }, [
        vue.createElementVNode("button", {
          class: "add-btn",
          onClick: $setup.goToAdd
        }, " + 新增收货地址 ")
      ])
    ]);
  }
  const PagesAddressAddressList = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["render", _sfc_render$2], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/address/address-list.vue"]]);
  const BASE_URL$1 = "http://10.0.2.2:8000";
  const _sfc_main$2 = {
    __name: "review",
    setup(__props, { expose: __expose }) {
      __expose();
      const product = vue.ref({});
      const rating = vue.ref(5);
      const content = vue.ref("");
      const tempImagePath = vue.ref("");
      onLoad(() => {
        const targetProduct = uni.getStorageSync("reviewProduct");
        if (targetProduct) {
          product.value = targetProduct;
        }
      });
      const formatImageUrl = (path) => {
        if (!path)
          return "";
        if (path.startsWith("http"))
          return path;
        return BASE_URL$1 + path;
      };
      const chooseImage = () => {
        uni.chooseImage({
          count: 1,
          // 这里简化为单图上传
          sizeType: ["compressed"],
          // 压缩图
          sourceType: ["album", "camera"],
          // 可以从相册选，也可以直接拍
          success: (res) => {
            tempImagePath.value = res.tempFilePaths[0];
          }
        });
      };
      const submitReview = () => {
        if (!content.value.trim()) {
          uni.showToast({ title: "写点评价吧~", icon: "none" });
          return;
        }
        const userInfo = uni.getStorageSync("userInfo");
        uni.showLoading({ title: "发布中...", mask: true });
        if (tempImagePath.value) {
          uni.uploadFile({
            url: `${BASE_URL$1}/api/reviews/`,
            filePath: tempImagePath.value,
            // 要上传的本地文件路径
            name: "image",
            // 后端接收文件的字段名 request.FILES.get('image')
            formData: {
              // 其他文本数据放在 formData 里
              "user_id": userInfo.user_id,
              "product_id": product.value.id,
              "rating": rating.value,
              "content": content.value
            },
            success: (res) => {
              uni.hideLoading();
              JSON.parse(res.data);
              if (res.statusCode === 200) {
                uni.showToast({ title: "发布成功！", icon: "success" });
                setTimeout(() => {
                  uni.navigateBack();
                }, 1500);
              }
            }
          });
        } else {
          uni.request({
            url: `${BASE_URL$1}/api/reviews/`,
            method: "POST",
            data: {
              user_id: userInfo.user_id,
              product_id: product.value.id,
              rating: rating.value,
              content: content.value
            },
            success: (res) => {
              uni.hideLoading();
              if (res.statusCode === 200) {
                uni.showToast({ title: "发布成功！", icon: "success" });
                setTimeout(() => {
                  uni.navigateBack();
                }, 1500);
              }
            }
          });
        }
      };
      const __returned__ = { BASE_URL: BASE_URL$1, product, rating, content, tempImagePath, formatImageUrl, chooseImage, submitReview, ref: vue.ref, get onLoad() {
        return onLoad;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "goods-info" }, [
        vue.createElementVNode("image", {
          class: "goods-img",
          src: $setup.formatImageUrl($setup.product.image),
          mode: "aspectFill"
        }, null, 8, ["src"]),
        vue.createElementVNode(
          "text",
          { class: "goods-name" },
          vue.toDisplayString($setup.product.name),
          1
          /* TEXT */
        )
      ]),
      vue.createElementVNode("view", { class: "rate-box" }, [
        vue.createElementVNode("text", { class: "rate-title" }, "综合评分"),
        vue.createElementVNode("view", { class: "stars" }, [
          (vue.openBlock(), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList(5, (i) => {
              return vue.createElementVNode("text", {
                key: i,
                class: vue.normalizeClass(["star", { "star-active": i <= $setup.rating }]),
                onClick: ($event) => $setup.rating = i
              }, "★", 10, ["onClick"]);
            }),
            64
            /* STABLE_FRAGMENT */
          ))
        ])
      ]),
      vue.createElementVNode("view", { class: "input-box" }, [
        vue.withDirectives(vue.createElementVNode(
          "textarea",
          {
            class: "textarea",
            "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.content = $event),
            placeholder: "宝贝满足你的期待吗？说说它的优点和美中不足吧...",
            maxlength: "200"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $setup.content]
        ]),
        vue.createElementVNode(
          "text",
          { class: "word-count" },
          vue.toDisplayString($setup.content.length) + "/200",
          1
          /* TEXT */
        )
      ]),
      vue.createElementVNode("view", { class: "upload-box" }, [
        vue.createElementVNode("text", { class: "upload-title" }, "添加买家秀"),
        vue.createElementVNode("view", { class: "image-list" }, [
          $setup.tempImagePath ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "image-item"
          }, [
            vue.createElementVNode("image", {
              class: "preview-img",
              src: $setup.tempImagePath,
              mode: "aspectFill"
            }, null, 8, ["src"]),
            vue.createElementVNode("text", {
              class: "delete-img",
              onClick: _cache[1] || (_cache[1] = ($event) => $setup.tempImagePath = "")
            }, "×")
          ])) : vue.createCommentVNode("v-if", true),
          !$setup.tempImagePath ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 1,
            class: "upload-btn",
            onClick: $setup.chooseImage
          }, [
            vue.createElementVNode("text", { class: "upload-icon" }, "+"),
            vue.createElementVNode("text", { class: "upload-text" }, "上传照片")
          ])) : vue.createCommentVNode("v-if", true)
        ])
      ]),
      vue.createElementVNode(
        "button",
        {
          class: vue.normalizeClass(["submit-btn", { "btn-disabled": !$setup.content }]),
          onClick: $setup.submitReview
        },
        "发布评价",
        2
        /* CLASS */
      )
    ]);
  }
  const PagesReviewReview = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$1], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/review/review.vue"]]);
  const _imports_0 = "/static/kefu-avatar.png";
  const BASE_URL = "http://10.0.2.2:8000";
  const _sfc_main$1 = {
    __name: "chat",
    setup(__props, { expose: __expose }) {
      __expose();
      const messageList = vue.ref([]);
      const inputText = vue.ref("");
      const currentUserId = vue.ref("");
      const scrollToView = vue.ref("");
      let pollingTimer = null;
      onShow(() => {
        const userInfo = uni.getStorageSync("userInfo");
        if (!userInfo) {
          uni.showToast({ title: "请先登录", icon: "none" });
          setTimeout(() => uni.navigateBack(), 1e3);
          return;
        }
        currentUserId.value = userInfo.user_id;
        fetchMessages(true);
        startPolling();
      });
      onHide(() => {
        stopPolling();
      });
      onUnload(() => {
        stopPolling();
      });
      const startPolling = () => {
        if (pollingTimer)
          return;
        pollingTimer = setInterval(() => {
          formatAppLog("log", "at pages/chat/chat.vue:79", "--- 自动拉取新消息 ---");
          fetchMessages(false);
        }, 3e3);
      };
      const stopPolling = () => {
        if (pollingTimer) {
          clearInterval(pollingTimer);
          pollingTimer = null;
        }
      };
      const fetchMessages = (showLoading = false) => {
        if (showLoading)
          uni.showLoading({ title: "加载中..." });
        uni.request({
          url: `${BASE_URL}/api/messages/?user_id=${currentUserId.value}`,
          method: "GET",
          success: (res) => {
            if (res.statusCode === 200) {
              if (res.data.length !== messageList.value.length) {
                messageList.value = res.data;
                scrollToBottom();
              }
            }
          },
          complete: () => {
            if (showLoading)
              uni.hideLoading();
          }
        });
      };
      const sendMessage = () => {
        if (!inputText.value.trim())
          return;
        const content = inputText.value;
        inputText.value = "";
        uni.request({
          url: `${BASE_URL}/api/messages/`,
          method: "POST",
          data: {
            user_id: currentUserId.value,
            content,
            sender_type: "user"
          },
          success: (res) => {
            if (res.statusCode === 201) {
              fetchMessages(false);
            }
          }
        });
      };
      const scrollToBottom = () => {
        vue.nextTick(() => {
          scrollToView.value = "scroll-bottom";
        });
      };
      const __returned__ = { BASE_URL, messageList, inputText, currentUserId, scrollToView, get pollingTimer() {
        return pollingTimer;
      }, set pollingTimer(v) {
        pollingTimer = v;
      }, startPolling, stopPolling, fetchMessages, sendMessage, scrollToBottom, ref: vue.ref, nextTick: vue.nextTick, get onShow() {
        return onShow;
      }, get onHide() {
        return onHide;
      }, get onUnload() {
        return onUnload;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "chat-container" }, [
      vue.createElementVNode("scroll-view", {
        class: "msg-list",
        "scroll-y": "true",
        "scroll-into-view": $setup.scrollToView
      }, [
        vue.createElementVNode("view", { class: "safe-tip" }, [
          vue.createElementVNode("text", null, "温馨提示：请勿泄露您的密码或银行卡信息")
        ]),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($setup.messageList, (msg, index) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: vue.normalizeClass(["msg-row", msg.sender_type === "user" ? "row-right" : "row-left"]),
              key: msg.id,
              id: "msg-" + msg.id
            }, [
              msg.sender_type === "admin" ? (vue.openBlock(), vue.createElementBlock("image", {
                key: 0,
                class: "avatar",
                src: _imports_0,
                mode: "aspectFill"
              })) : vue.createCommentVNode("v-if", true),
              vue.createElementVNode(
                "view",
                {
                  class: vue.normalizeClass(["msg-bubble", msg.sender_type === "user" ? "bubble-user" : "bubble-admin"])
                },
                [
                  vue.createElementVNode(
                    "text",
                    null,
                    vue.toDisplayString(msg.content),
                    1
                    /* TEXT */
                  )
                ],
                2
                /* CLASS */
              ),
              msg.sender_type === "user" ? (vue.openBlock(), vue.createElementBlock("image", {
                key: 1,
                class: "avatar",
                src: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
                mode: "aspectFill"
              })) : vue.createCommentVNode("v-if", true)
            ], 10, ["id"]);
          }),
          128
          /* KEYED_FRAGMENT */
        )),
        vue.createElementVNode("view", {
          id: "scroll-bottom",
          style: { "height": "20rpx" }
        })
      ], 8, ["scroll-into-view"]),
      vue.createElementVNode("view", { class: "input-area" }, [
        vue.withDirectives(vue.createElementVNode(
          "input",
          {
            class: "chat-input",
            "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.inputText = $event),
            placeholder: "请输入您的问题...",
            "confirm-type": "send",
            onConfirm: $setup.sendMessage
          },
          null,
          544
          /* NEED_HYDRATION, NEED_PATCH */
        ), [
          [vue.vModelText, $setup.inputText]
        ]),
        vue.createElementVNode(
          "button",
          {
            class: vue.normalizeClass(["send-btn", { "btn-active": $setup.inputText }]),
            onClick: $setup.sendMessage
          },
          "发送",
          2
          /* CLASS */
        )
      ])
    ]);
  }
  const PagesChatChat = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/pages/chat/chat.vue"]]);
  __definePage("pages/index/index", PagesIndexIndex);
  __definePage("pages/login/login", PagesLoginLogin);
  __definePage("pages/detail/detail", PagesDetailDetail);
  __definePage("pages/cart/cart", PagesCartCart);
  __definePage("pages/profile/profile", PagesProfileProfile);
  __definePage("pages/profile/profile-edit", PagesProfileProfileEdit);
  __definePage("pages/favorites/favorites", PagesFavoritesFavorites);
  __definePage("pages/checkout/checkout", PagesCheckoutCheckout);
  __definePage("pages/address/address", PagesAddressAddress);
  __definePage("pages/order-list/order-list", PagesOrderListOrderList);
  __definePage("pages/address/address-list", PagesAddressAddressList);
  __definePage("pages/review/review", PagesReviewReview);
  __definePage("pages/chat/chat", PagesChatChat);
  const _sfc_main = {
    onLaunch: function() {
      formatAppLog("log", "at App.vue:4", "App Launch");
    },
    onShow: function() {
      formatAppLog("log", "at App.vue:7", "App Show");
    },
    onHide: function() {
      formatAppLog("log", "at App.vue:10", "App Hide");
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "C:/Users/HP/Desktop/AppVue/FashionApp/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    return {
      app
    };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
