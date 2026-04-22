// pages/index/index.js
Page({
  goToBluetooth() {
    wx.navigateTo({ url: '/pages/bluetooth/bluetooth' })
  },
  goToWifi() {
    wx.navigateTo({ url: '/pages/wifi/wifi' })
  }
})
