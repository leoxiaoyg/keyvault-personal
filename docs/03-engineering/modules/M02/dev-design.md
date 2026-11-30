# M02 开发设计

## 架构
- 边界：列表摘要、详情和编辑的手机呈现。保存仍走现有 `saveEntry`。
- 数据：列表投影不含密码。详情仍接收完整条目。
- 依赖模块：M01
- 代码路径：`src/renderer/src/phone/contract.ts`、`src/renderer/src/phone/PhoneHome.tsx`、`src/renderer/src/EntryDetailDialog.tsx`、`src/renderer/src/App.tsx`
- ADR：无

## 业务
- 实现所依据的功能点：M02-F01-P01、M02-F01-P02、M02-F01-P03、M02-F01-P04、M02-F02-P01、M02-F02-P02、M02-F03-P01、M02-F03-P02、M02-F03-P03
- 状态：点行记录详情 id。取消编辑不调用保存。保存成功关闭编辑页。
- 规则（只展开已有功能点，不新增产品行为）：空列表文案按是否在筛选切换。详情底栏为编辑和移入回收站。输入字号 16。
- 失败与回滚：保存失败时编辑页保持打开。

## 代码结构
- 入口：`toPhoneListRow`、`emptyLabel`、`EntryDetailDialog`
- 与影响边对应的调用点：`PhoneHome` 点行调用 `onOpen`；详情底栏调用编辑和移入确认。
