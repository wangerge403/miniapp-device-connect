// pages/bluetooth/bluetooth.js
Page({
  data: {
    scanning: false,
    devices: [],
    connectedDevice: null
  },

  onUnload() {
    // 页面卸载时停止扫描
    this.stopScan()
  },

  // 切换扫描状态
  toggleScan() {
    if (this.data.scanning) {
      this.stopScan()
    } else {
      this.startScan()
    }
  },

  // 开始扫描蓝牙设备
  startScan() {
    const that = this
    // 先初始化蓝牙适配器
    wx.openBluetoothAdapter({
      success() {
        that.setData({ scanning: true, devices: [] })
        // 开始搜索蓝牙设备
        wx.startBluetoothDevicesDiscovery({
          allowDuplicatesKey: false,
          success() {
            // 监听发现新设备事件
            wx.onBluetoothDeviceFound((res) => {
              const newDevices = res.devices.filter(d => d.name || d.localName)
              if (newDevices.length === 0) return

              const currentDevices = that.data.devices
              newDevices.forEach(device => {
                device.name = device.name || device.localName
                const idx = currentDevices.findIndex(d => d.deviceId === device.deviceId)
                if (idx === -1) {
                  currentDevices.push(device)
                } else {
                  currentDevices[idx] = { ...currentDevices[idx], ...device }
                }
              })
              that.setData({ devices: currentDevices })
            })
          },
          fail(err) {
            console.error('扫描启动失败:', err)
            wx.showToast({ title: '扫描启动失败', icon: 'none' })
            that.setData({ scanning: false })
          }
        })
      },
      fail(err) {
        console.error('蓝牙初始化失败:', err)
        let msg = '请打开蓝牙'
        if (err.errCode === 10001) {
          msg = '请先开启手机蓝牙'
        }
        wx.showToast({ title: msg, icon: 'none' })
      }
    })
  },

  // 停止扫描
  stopScan() {
    wx.stopBluetoothDevicesDiscovery()
    this.setData({ scanning: false })
  },

  // 连接蓝牙设备
  connectDevice(e) {
    const device = e.currentTarget.dataset.device
    if (this.data.connectedDevice) {
      wx.showToast({ title: '请先断开当前设备', icon: 'none' })
      return
    }

    const that = this
    // 标记连接中状态
    const devices = that.data.devices.map(d => {
      if (d.deviceId === device.deviceId) d.connecting = true
      return d
    })
    that.setData({ devices })

    wx.createBLEConnection({
      deviceId: device.deviceId,
      timeout: 10000,
      success() {
        that.stopScan()
        // 从列表中移除已连接设备，设置为已连接
        const remaining = that.data.devices.filter(d => d.deviceId !== device.deviceId)
        that.setData({
          connectedDevice: { ...device, connecting: false },
          devices: remaining
        })
        wx.showToast({ title: '连接成功', icon: 'success' })

        // 监听连接断开
        wx.onBLEConnectionStateChange((res) => {
          if (!res.connected && res.deviceId === device.deviceId) {
            that.setData({ connectedDevice: null })
            wx.showToast({ title: '设备已断开', icon: 'none' })
          }
        })
      },
      fail(err) {
        console.error('连接失败:', err)
        const devices = that.data.devices.map(d => {
          if (d.deviceId === device.deviceId) d.connecting = false
          return d
        })
        that.setData({ devices })
        wx.showToast({ title: '连接失败，请重试', icon: 'none' })
      }
    })
  },

  // 断开连接
  disconnect() {
    const that = this
    const device = this.data.connectedDevice
    if (!device) return

    wx.closeBLEConnection({
      deviceId: device.deviceId,
      success() {
        that.setData({ connectedDevice: null })
        wx.showToast({ title: '已断开连接', icon: 'success' })
      },
      fail() {
        wx.showToast({ title: '断开失败', icon: 'none' })
      }
    })
  }
})
