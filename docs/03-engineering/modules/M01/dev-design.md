# M01 开发设计

## 架构
- 边界：只决定壳和手机顶栏、搜索、底栏。不保存条目。
- 数据：无新存储。
- 依赖模块：无
- 代码路径：`src/renderer/src/phone/contract.ts`、`src/renderer/src/phone/PhoneHome.tsx`
- ADR：无

## 业务
- 实现所依据的功能点：M01-F01-P01、M01-F01-P02、M01-F01-P03、M01-F02-P01、M01-F02-P02、M01-F02-P03、M01-F03-P01、M01-F03-P02、M01-F03-P03
- 状态：原生为真则壳是 phone，宽度不参与。
- 规则（只展开已有功能点，不新增产品行为）：顶栏动作只有锁定。搜索通栏。底栏固定。主按钮只有添加。更多菜单项固定。
- 失败与回滚：原生判定失败时用 desktop。

## 代码结构
- 入口：`resolveShell`、`PhoneHome`
- 与影响边对应的调用点：`App` 在原生时渲染 `PhoneHome`，电脑路径不渲染底栏。
