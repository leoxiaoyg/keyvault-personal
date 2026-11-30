# M03 开发设计

## 架构
- 边界：更多菜单、回收站入口、确认门、返回键和后台锁定。加密和回收站存储沿用现有接口。
- 数据：皮肤在原生环境只写 localStorage。
- 依赖模块：M01、M02
- 代码路径：`src/renderer/src/phone/contract.ts`、`src/renderer/src/App.tsx`、`src/renderer/src/TrashDialog.tsx`
- ADR：无

## 业务
- 实现所依据的功能点：M03-F01-P01、M03-F01-P02、M03-F01-P03、M03-F01-P04、M03-F02-P01、M03-F02-P02、M03-F02-P03、M03-F02-P04、M03-F03-P01、M03-F03-P02、M03-F03-P03
- 状态：`pickingFile` 为真时后台不锁定。浮层栈最上一层由返回键关闭。主页面第一次返回只提示，两秒内再按才退出。
- 规则（只展开已有功能点，不新增产品行为）：未确认不调用移入或彻底删除。取消导出不提示失败。
- 失败与回滚：导入失败不改当前列表。导入用备份文件里的盐和用户当场输入的主密码派生密钥，不用当前库已经解开的密钥。导出不分成跨设备和本机两种。

## 代码结构
- 入口：`decideBack`、`shouldLockOnBackground`、`confirmGate`
- 与影响边对应的调用点：`App` 注册 Capacitor `backButton` 和 `appStateChange`，导入导出前后切换 `pickingFile`。
