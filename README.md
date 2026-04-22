# 蓝牙 & WiFi 连接助手小程序

一个简单的微信小程序 demo，用来扫描和连接周围的蓝牙设备和 WiFi 网络。

## 功能

- 扫描周围蓝牙设备，展示设备名称、ID、信号强度
- 点击连接/断开蓝牙设备，实时显示连接状态
- 扫描周围 WiFi 网络，按信号强度排序
- 加密 WiFi 弹出密码框，开放网络直接连接
- 信号强度可视化展示

## 页面结构

```
pages/
├── index/        # 首页，入口导航
├── bluetooth/    # 蓝牙扫描与连接
└── wifi/         # WiFi 扫描与连接
```

## 怎么跑起来

1. 用微信开发者工具打开项目目录
2. 首页点蓝牙或 WiFi 进去就行

就这么简单，没有额外依赖。

## 注意事项（踩坑记录）

### 必须真机调试

蓝牙和 WiFi 的 API 在模拟器上跑不了，别在模拟器上试了浪费时间，直接上真机。

### 蓝牙相关

- 安卓需要开启定位权限，不然扫描不到设备，这个坑很多人踩过
- `wx.openBluetoothAdapter` 失败大概率是手机蓝牙没开
- 有些设备没有广播名称，代码里已经过滤掉了（不然列表里全是"未知设备"没啥意义）
- BLE 连接不太稳定，偶尔会断，建议业务层做重连逻辑
- iOS 拿不到设备 MAC 地址，`deviceId` 是系统生成的 UUID，每次重新扫描可能不一样

### WiFi 相关

- `wx.connectWifi` 这个接口限制比较多，部分安卓机型可能不支持
- iOS 上连接 WiFi 需要用户手动确认，没法完全自动化
- WiFi 扫描结果的信号强度原始值是负数 dBm，代码里已经转成百分比了
- 隐藏 SSID 的网络扫描得到但没法直接连，需要手动输入 SSID

### 权限问题

- 首次使用会弹授权框，用户拒绝了就没法用了
- 安卓 6.0+ 蓝牙扫描需要定位权限（没错，扫蓝牙要定位权限，别问为什么）
- 如果是企业小程序，WiFi 相关接口可能需要额外申请权限

### 其他

- 这只是个 demo，没做错误重试、断线重连这些，生产环境记得加上
- 蓝牙连接成功后如果要读写数据，还需要获取 services 和 characteristics，
- 建议在 `app.json` 里加上 `"requiredPrivateInfos"` 声明需要的隐私接口

## 用到的 API

| 功能 | API |
|------|-----|
| 蓝牙初始化 | `wx.openBluetoothAdapter` |
| 蓝牙扫描 | `wx.startBluetoothDevicesDiscovery` |
| 蓝牙连接 | `wx.createBLEConnection` |
| 蓝牙断开 | `wx.closeBLEConnection` |
| WiFi 初始化 | `wx.startWifi` |
| WiFi 扫描 | `wx.getWifiList` |
| WiFi 连接 | `wx.connectWifi` |

---

有问题直接看微信官方文档，API 变动比较频繁，以官方为准。
