// pages/wifi/wifi.js
Page({
  data: {
    scanning: false,
    wifiList: [],
    connectedWifi: null,
    showPasswordModal: false,
    selectedWifi: null,
    password: ''
  },

  onUnload() {
    this.stopScan()
  },

  // 切换扫描
  toggleScan() {
    if (this.data.scanning) {
      this.stopScan()
    } else {
      this.startScan()
    }
  },

  // 开始扫描WiFi
  startScan() {
    const that = this
    wx.startWifi({
      success() {
        that.setData({ scanning: true, wifiList: [] })

        // 监听WiFi列表变化
        wx.onGetWifiList((res) => {
          const wifiList = res.wifiList
            .filter(w => w.SSID) // 过滤掉空SSID
            .map(w => ({
              ...w,
              // 将信号强度转为百分比（原始值通常为负数dBm）
              signalStrength: Math.min(100, Math.max(0, 2 * (w.signalStrength + 100)))
            }))
            .sort((a, b) => b.signalStrength - a.signalStrength) // 按信号强度排序

          that.setData({ wifiList, scanning: false })
        })

        wx.getWifiList({
          fail(err) {
            console.error('获取WiFi列表失败:', err)
            that.setData({ scanning: false })
            wx.showToast({ title: '获取WiFi列表失败', icon: 'none' })
          }
        })
      },
      fail(err) {
        console.error('WiFi初始化失败:', err)
        wx.showToast({ title: '请确认WiFi权限已开启', icon: 'none' })
      }
    })
  },

  // 停止扫描
  stopScan() {
    this.setData({ scanning: false })
    wx.offGetWifiList()
  },

  // 点击WiFi项
  onWifiTap(e) {
    const wifi = e.currentTarget.dataset.wifi
    if (wifi.secure) {
      // 加密网络，弹出密码输入框
      this.setData({
        showPasswordModal: true,
        selectedWifi: wifi,
        password: ''
      })
    } else {
      // 开放网络，直接连接
      this.setData({ selectedWifi: wifi })
      this.connectWifi()
    }
  },

  // 密码输入
  onPasswordInput(e) {
    this.setData({ password: e.detail.value })
  },

  // 关闭弹窗
  closeModal() {
    this.setData({
      showPasswordModal: false,
      selectedWifi: null,
      password: ''
    })
  },

  // 连接WiFi
  connectWifi() {
    const that = this
    const { selectedWifi, password } = this.data

    if (selectedWifi.secure && !password) {
      wx.showToast({ title: '请输入密码', icon: 'none' })
      return
    }

    wx.showLoading({ title: '连接中...' })

    wx.connectWifi({
      SSID: selectedWifi.SSID,
      BSSID: selectedWifi.BSSID,
      password: password,
      success() {
        that.setData({
          connectedWifi: selectedWifi,
          showPasswordModal: false,
          password: ''
        })
        wx.hideLoading()
        wx.showToast({ title: '连接成功', icon: 'success' })
      },
      fail(err) {
        console.error('WiFi连接失败:', err)
        wx.hideLoading()
        let msg = '连接失败'
        if (err.errCode === 12007) {
          msg = '密码错误'
        } else if (err.errCode === 12005) {
          msg = '未找到该网络'
        }
        wx.showToast({ title: msg, icon: 'none' })
      }
    })
  }
})
