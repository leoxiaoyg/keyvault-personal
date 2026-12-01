# KeyVault Personal

**一个本地优先、零知识的个人密码管理器。**

所有敏感数据均使用 AES-256-GCM 加密，并且**只保存在你自己的设备上**——无云端、无账号、无遥测、无订阅。你的密码永远属于你自己。

![License](https://img.shields.io/badge/license-MIT-blue) ![Platform](https://img.shields.io/badge/platform-Windows-lightgrey) ![Electron](https://img.shields.io/badge/Electron-41-47848F) ![React](https://img.shields.io/badge/React-19-61DAFB)

## 为什么是 KeyVault Personal？

大多数密码管理器都要你注册账号、付订阅费，并把你的数据存进它们的云。KeyVault Personal 反其道而行：它是一个**单用户、离线优先**的密码库，由一名工程师为自己使用而打造。你的保险库文件（`vault.dat`）就在你自己的磁盘上，由主密码保护——主密码从不出本机，也从不落地存储。

如果你遗失了主密码，数据将无法恢复。这是设计使然。

## 功能特性

- **分层管理** —— 三级模型：`站点 → 账号 → 绑定`。在一个站点下管理多个账号（工作 / 个人），每个账号可配置自定义绑定（手机号、邮箱、恢复信息）。
- **零知识加密** —— 密钥由 `PBKDF2-HMAC-SHA512`（100,000 次迭代）派生，数据用 `AES-256-GCM`（带认证加密）加密。
- **内存安全** —— 解锁后主密钥仅存于内存，在锁定或退出时被**清零**（物理擦除）。
- **穿透式搜索** —— 一个搜索框同时检索站点名、用户名与绑定属性。
- **标签分类** —— 每条条目最多添加 3 个标签，可复用已有标签或直接创建新标签，并按标签筛选列表。
- **视图与详情** —— 可在卡片视图和列表视图之间切换；查看详情不需要进入编辑界面。
- **关闭行为设置** —— 可选择关闭窗口时退出程序，或最小化到系统托盘；托盘模式会先锁定保险库。
- **皮肤** —— 设置里可在纸白和夜色之间切换。默认是纸白。
- **回收站** —— 删除前会先确认。确认后条目进入回收站，只显示名称、地址和用户名；还原后才能查看密码。回收站里可以彻底删除。
- **剪贴板卫生** —— 复制的密码在 30 秒后自动从系统剪贴板清除。
- **锁定保护** —— 可手动锁定，关闭窗口也会锁定；重新打开始终需要主密码。
- **纯本地存储** —— 保险库文件存于应用数据目录，支持手动**导出 / 导入**（`.kvault`）用于备份与跨设备迁移。
- **纸质备份** —— 点打印先出预览，确认后才写成 PDF 或图片，并打开系统打印。这份文件是明文，只适合离线收好。
- **Windows 安装包** —— 双击安装程序完成安装，并创建开始菜单和桌面快捷方式。安装后直接打开，不会每次启动都重新解压。
- **Android 手机壳** —— 手机上使用独立的上栏、一列列表和底栏。列表不显示密码。电脑窗口仍是原来的横排界面。
- **版本** —— 解锁后的主页面显示当前版本。Android 在主页面按返回会提示再按一次，两秒内再按就退出程序。

## 安全模型

| 参数 | 取值 |
|---|---|
| 密钥派生 | PBKDF2-HMAC-SHA512 |
| 迭代次数 | 100,000 |
| 密钥长度 | 32 字节（256 位） |
| 对称算法 | AES-256-GCM |
| IV | 12 字节 |
| Salt | 16 字节 |
| 文件头 | `[Salt 16][IV 12][AuthTag 16][Ciphertext]` |

- 主密码**绝不存储**——不在磁盘，也不在解锁会话之外的内存中。
- 保险库文件**从不**经网络传输。应用不做任何遥测、分析或更新回传。
- 剪贴板内容 30 秒后自毁。

做不到的部分写在 [SECURITY.md](SECURITY.md)。关闭窗口会锁定保险库。目前没有空闲超时。这不是 SM2/SM3/SM4。

## 支持平台

| 平台 | 状态 |
|---|---|
| Windows 安装包 | 已支持 |
| Android | 实验性——文件格式一致，真机互通仍待验证 |
| macOS / Linux | 仅源码构建 |

第一次创建保险库时要输入两次主密码，两次相同才建立。设置里可以清除全部数据；确认后条目和主密码都会删除，并回到创建页。加密备份请在应用内 **导出** `.kvault`。拿到另一台设备后，导入时填写这份备份的主密码；密码相同即可并入，已有站点保留。电脑坏了还想对着纸或图片找回账号，用 **打印**：先预览，确认后再导出 PDF/图片。那份是明文。主密码遗失后，`.kvault` 打不开。

## 截图

![主保险库列表](assets/screenshot-1.png)
![带多账号管理的编辑界面](assets/screenshot-2.png)
![标签与筛选](assets/screenshot-3.png)
![解锁界面](assets/ScreenShot_3.png)

## 技术栈

| 层级 | 技术 |
|---|---|
| UI | React 19 + TypeScript + Tailwind CSS 4 |
| 桌面外壳 | Electron 41（electron-vite） |
| 加密核心 | 共享 `@keyvault/core` 包（Node.js 原生 `crypto`） |
| 移动桥接 | Capacitor 7 + 自定义 Kotlin 加密插件 |

加密核心被抽取到 [`packages/vault-core`](packages/vault-core)，使桌面端（Electron 主进程）与 Android 应用（Kotlin 插件）共享同一套保险库格式——桌面创建的保险库文件可在 Android 导入，反之亦然。

## 快速开始

### 下载

Windows 1.2.14：

- [安装程序](https://github.com/leoxiaoyg/keyvault-personal/releases/download/v1.2.14/KeyVault%20Personal%20Setup%201.2.14.exe) — 安装一次，并创建开始菜单和桌面快捷方式
- [便携压缩包](https://github.com/leoxiaoyg/keyvault-personal/releases/download/v1.2.14/KeyVault%20Personal-1.2.14-win.zip) — 解压后直接运行，不用安装

其他版本在 [Releases](https://github.com/leoxiaoyg/keyvault-personal/releases)。

### 从源码构建

```bash
# 1. 安装依赖
npm install

# 2. 运行 vault-core 测试
npm test

# 3. 开发模式运行
npm run dev

# 4. 构建生产包
npm run build

# 5. 打包 Windows 安装程序
npm run package
# → dist/KeyVault Personal Setup 1.2.14.exe
# → dist/win-unpacked/KeyVault Personal.exe
# → dist/KeyVault Personal-1.2.14-win.zip
```

### Android（实验性）

> **状态：实验性。** Capacitor 外壳、Kotlin 加密插件与共享渲染层已实现；真机测试与跨平台保险库互通验证仍在进行。尚不建议作为日常主力使用。

```bash
cd mobile
npm run android:prepare
cd android
./gradlew.bat assembleDebug
```

详见 [docs/MOBILE.md](docs/MOBILE.md) 与 [docs/ANDROID-PACKAGING.md](docs/ANDROID-PACKAGING.md)。

## 保险库文件位置

| 平台 | 路径 |
|---|---|
| Windows | `%APPDATA%/keyvault-personal/vault.dat` |
| macOS | `~/Library/Application Support/keyvault-personal/vault.dat` |
| Linux | `~/.config/keyvault-personal/vault.dat` |
| Android | `context.filesDir/vault.dat` |

加密备份：在应用内导出 `.kvault`。可读的离线副本：打印 → 确认 → PDF 或图片。

## 项目结构

```
packages/vault-core/        # 共享加密核心（桌面 + 移动）
src/
  main/                     # Electron 主进程（保险库 I/O、存储）
  preload/                  # 上下文桥接
  renderer/                 # React UI（与移动构建共享）
mobile/
  android-plugin/           # Kotlin 加密插件（PBKDF2 + AES-GCM）
  scripts/                  # 同步 / 插件安装辅助
docs/                       # 架构、测试、移动端与打包
```

## 文档

- [架构说明](docs/ARCHITECTURE.md)
- [安全边界](SECURITY.md)
- [测试计划](docs/TESTING.md)
- [Android](docs/MOBILE.md)
- [更新记录](CHANGELOG.md)
- [路线图](docs/ROADMAP.md)
- [项目复盘](docs/RETROSPECTIVE.zh-CN.md)

## 参与贡献

欢迎提交 Issue 与 Pull Request。这是一个利用业余时间维护的个人项目，回复可能较慢——但每一条都会看。

## 许可证

[MIT](LICENSE)
