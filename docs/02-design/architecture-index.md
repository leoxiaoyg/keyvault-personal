# 架构索引

> 查找功能、判断影响时只读本文件。先定位表，再影响表，再打开表中路径。

## 模块依赖

```mermaid
flowchart LR
  M01[M01 手机壳]
  M02[M02 条目]
  M03[M03 保险库动作]
  M01 --> M02
  M01 --> M03
  M02 --> M03
```

## 定位表

| ID | 名称 | 类型 | 父 ID | 产品文档 | 代码路径 | API | 手册 |
|----|------|------|-------|----------|----------|-----|------|
| M01 | 手机壳 | 模块 | — | docs/01-product/product-design.md#M01-手机壳 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md | docs/01-product/user-manual.md#M01-F01-原生判定 |
| M01-F01 | 原生判定 | 功能项 | M01 | docs/01-product/modules/M01/feature-items.md#M01-F01-原生判定 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md | docs/01-product/user-manual.md#M01-F01-原生判定 |
| M01-F01-P01 | 原生竖屏使用手机壳 | 功能点 | M01-F01 | docs/01-product/modules/M01/feature-points.md#M01-F01-P01-原生竖屏使用手机壳 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md#resolveshell | docs/01-product/user-manual.md#M01-F01-原生判定 |
| M01-F01-P02 | 原生横屏仍用手机壳 | 功能点 | M01-F01 | docs/01-product/modules/M01/feature-points.md#M01-F01-P02-原生横屏仍用手机壳 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md#resolveshell | docs/01-product/user-manual.md#M01-F01-原生判定 |
| M01-F01-P03 | 非原生保持电脑壳 | 功能点 | M01-F01 | docs/01-product/modules/M01/feature-points.md#M01-F01-P03-非原生保持电脑壳 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md#resolveshell | docs/01-product/user-manual.md#M01-F01-原生判定 |
| M01-F02 | 顶栏与搜索 | 功能项 | M01 | docs/01-product/modules/M01/feature-items.md#M01-F02-顶栏与搜索 | src/renderer/src/phone/PhoneHome.tsx | docs/03-engineering/api/M01.md | docs/01-product/user-manual.md#M01-F02-顶栏与搜索 |
| M01-F02-P01 | 顶栏显示标题、版本和锁定 | 功能点 | M01-F02 | docs/01-product/modules/M01/feature-points.md#M01-F02-P01-顶栏显示标题、版本和锁定 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md#phone_header_actions | docs/01-product/user-manual.md#M01-F02-顶栏与搜索 |
| M01-F02-P02 | 搜索通栏 | 功能点 | M01-F02 | docs/01-product/modules/M01/feature-points.md#M01-F02-P02-搜索通栏 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md#phone_search_placeholder | docs/01-product/user-manual.md#M01-F02-顶栏与搜索 |
| M01-F02-P03 | 标签与搜索同时生效 | 功能点 | M01-F02 | docs/01-product/modules/M01/feature-points.md#M01-F02-P03-标签与搜索同时生效 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md#matchesquery | docs/01-product/user-manual.md#M01-F02-顶栏与搜索 |
| M01-F03 | 底栏 | 功能项 | M01 | docs/01-product/modules/M01/feature-items.md#M01-F03-底栏 | src/renderer/src/phone/PhoneHome.tsx | docs/03-engineering/api/M01.md | docs/01-product/user-manual.md#M01-F03-底栏 |
| M01-F03-P01 | 底栏固定并避开安全区 | 功能点 | M01-F03 | docs/01-product/modules/M01/feature-points.md#M01-F03-P01-底栏固定并避开安全区 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md#phone_bottom_fixed | docs/01-product/user-manual.md#M01-F03-底栏 |
| M01-F03-P02 | 只有添加是主按钮 | 功能点 | M01-F03 | docs/01-product/modules/M01/feature-points.md#M01-F03-P02-只有添加是主按钮 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md#phone_bottom_primary | docs/01-product/user-manual.md#M01-F03-底栏 |
| M01-F03-P03 | 更多打开菜单 | 功能点 | M01-F03 | docs/01-product/modules/M01/feature-points.md#M01-F03-P03-更多打开菜单 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M01.md#phone_more_actions | docs/01-product/user-manual.md#M01-F03-底栏 |
| M02 | 条目 | 模块 | — | docs/01-product/product-design.md#M02-条目 | src/renderer/src/phone/PhoneHome.tsx | docs/03-engineering/api/M02.md | docs/01-product/user-manual.md#M02-F01-列表 |
| M02-F01 | 列表 | 功能项 | M02 | docs/01-product/modules/M02/feature-items.md#M02-F01-列表 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M02.md | docs/01-product/user-manual.md#M02-F01-列表 |
| M02-F01-P01 | 一列摘要 | 功能点 | M02-F01 | docs/01-product/modules/M02/feature-points.md#M02-F01-P01-一列摘要 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M02.md#tophonelistrow | docs/01-product/user-manual.md#M02-F01-列表 |
| M02-F01-P02 | 列表不含密码 | 功能点 | M02-F01 | docs/01-product/modules/M02/feature-points.md#M02-F01-P02-列表不含密码 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M02.md#tophonelistrow | docs/01-product/user-manual.md#M02-F01-列表 |
| M02-F01-P03 | 点行打开详情 | 功能点 | M02-F01 | docs/01-product/modules/M02/feature-points.md#M02-F01-P03-点行打开详情 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M02.md#openrow | docs/01-product/user-manual.md#M02-F01-列表 |
| M02-F01-P04 | 空列表 | 功能点 | M02-F01 | docs/01-product/modules/M02/feature-points.md#M02-F01-P04-空列表 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M02.md#emptylabel | docs/01-product/user-manual.md#M02-F01-列表 |
| M02-F02 | 详情 | 功能项 | M02 | docs/01-product/modules/M02/feature-items.md#M02-F02-详情 | src/renderer/src/EntryDetailDialog.tsx | docs/03-engineering/api/M02.md | docs/01-product/user-manual.md#M02-F02-详情 |
| M02-F02-P01 | 详情可查看和复制密码 | 功能点 | M02-F02 | docs/01-product/modules/M02/feature-points.md#M02-F02-P01-详情可查看和复制密码 | src/renderer/src/EntryDetailDialog.tsx | docs/03-engineering/api/M02.md#detailpassword | docs/01-product/user-manual.md#M02-F02-详情 |
| M02-F02-P02 | 详情底栏编辑与移入回收站 | 功能点 | M02-F02 | docs/01-product/modules/M02/feature-points.md#M02-F02-P02-详情底栏编辑与移入回收站 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M02.md#phone_detail_actions | docs/01-product/user-manual.md#M02-F02-详情 |
| M02-F03 | 编辑 | 功能项 | M02 | docs/01-product/modules/M02/feature-items.md#M02-F03-编辑 | src/renderer/src/App.tsx | docs/03-engineering/api/M02.md | docs/01-product/user-manual.md#M02-F03-编辑 |
| M02-F03-P01 | 全屏编辑且输入字号 16 | 功能点 | M02-F03 | docs/01-product/modules/M02/feature-points.md#M02-F03-P01-全屏编辑且输入字号-16 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M02.md#phone_input_font_px | docs/01-product/user-manual.md#M02-F03-编辑 |
| M02-F03-P02 | 取消不保存 | 功能点 | M02-F03 | docs/01-product/modules/M02/feature-points.md#M02-F03-P02-取消不保存 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M02.md#editoraftercancel | docs/01-product/user-manual.md#M02-F03-编辑 |
| M02-F03-P03 | 保存后回到列表 | 功能点 | M02-F03 | docs/01-product/modules/M02/feature-points.md#M02-F03-P03-保存后回到列表 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M02.md#editoraftersave | docs/01-product/user-manual.md#M02-F03-编辑 |
| M03 | 保险库动作 | 模块 | — | docs/01-product/product-design.md#M03-保险库动作 | src/renderer/src/App.tsx | docs/03-engineering/api/M03.md | docs/01-product/user-manual.md#M03-F01-更多 |
| M03-F01 | 更多 | 功能项 | M03 | docs/01-product/modules/M03/feature-items.md#M03-F01-更多 | src/renderer/src/phone/PhoneHome.tsx | docs/03-engineering/api/M03.md | docs/01-product/user-manual.md#M03-F01-更多 |
| M03-F01-P01 | 导入备份 | 功能点 | M03-F01 | docs/01-product/modules/M03/feature-points.md#M03-F01-P01-导入备份 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#confirmgate | docs/01-product/user-manual.md#M03-F01-更多 |
| M03-F01-P02 | 导出备份 | 功能点 | M03-F01 | docs/01-product/modules/M03/feature-points.md#M03-F01-P02-导出备份 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#exportcancelled | docs/01-product/user-manual.md#M03-F01-更多 |
| M03-F01-P03 | 更多打开回收站 | 功能点 | M03-F01 | docs/01-product/modules/M03/feature-points.md#M03-F01-P03-更多打开回收站 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#morechoice | docs/01-product/user-manual.md#M03-F01-更多 |
| M03-F01-P04 | 切换皮肤 | 功能点 | M03-F01 | docs/01-product/modules/M03/feature-points.md#M03-F01-P04-切换皮肤 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#skinstore | docs/01-product/user-manual.md#M03-F01-更多 |
| M03-F02 | 回收站与确认 | 功能项 | M03 | docs/01-product/modules/M03/feature-items.md#M03-F02-回收站与确认 | src/renderer/src/TrashDialog.tsx | docs/03-engineering/api/M03.md | docs/01-product/user-manual.md#M03-F02-回收站与确认 |
| M03-F02-P01 | 回收站只显示摘要 | 功能点 | M03-F02 | docs/01-product/modules/M03/feature-points.md#M03-F02-P01-回收站只显示摘要 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#trashrow | docs/01-product/user-manual.md#M03-F02-回收站与确认 |
| M03-F02-P02 | 还原 | 功能点 | M03-F02 | docs/01-product/modules/M03/feature-points.md#M03-F02-P02-还原 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#restorecall | docs/01-product/user-manual.md#M03-F02-回收站与确认 |
| M03-F02-P03 | 彻底删除需确认 | 功能点 | M03-F02 | docs/01-product/modules/M03/feature-points.md#M03-F02-P03-彻底删除需确认 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#confirmgate | docs/01-product/user-manual.md#M03-F02-回收站与确认 |
| M03-F02-P04 | 移入回收站可取消 | 功能点 | M03-F02 | docs/01-product/modules/M03/feature-points.md#M03-F02-P04-移入回收站可取消 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#confirmgate | docs/01-product/user-manual.md#M03-F02-回收站与确认 |
| M03-F03 | 返回与锁定 | 功能项 | M03 | docs/01-product/modules/M03/feature-items.md#M03-F03-返回与锁定 | src/renderer/src/App.tsx | docs/03-engineering/api/M03.md | docs/01-product/user-manual.md#M03-F03-返回与锁定 |
| M03-F03-P01 | 返回先关浮层 | 功能点 | M03-F03 | docs/01-product/modules/M03/feature-points.md#M03-F03-P01-返回先关浮层 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#decideback | docs/01-product/user-manual.md#M03-F03-返回与锁定 |
| M03-F03-P02 | 主页面连按两次返回退出 | 功能点 | M03-F03 | docs/01-product/modules/M03/feature-points.md#M03-F03-P02-主页面连按两次返回退出 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#decideback | docs/01-product/user-manual.md#M03-F03-返回与锁定 |
| M03-F03-P03 | 离开应用时锁定 | 功能点 | M03-F03 | docs/01-product/modules/M03/feature-points.md#M03-F03-P03-离开应用时锁定 | src/renderer/src/phone/contract.ts | docs/03-engineering/api/M03.md#shouldlockonbackground | docs/01-product/user-manual.md#M03-F03-返回与锁定 |

## 影响表

| 源 ID | 关系 | 目标 ID | 影响什么 | 必读文档 | 必回归用例 |
|-------|------|---------|----------|----------|------------|
| M01-F01-P01 | 界面共用 | M01-F02-P01 | 原生壳带上顶栏 | docs/01-product/modules/M01/feature-points.md | TC-M01-F02-P01 |
| M01-F01-P02 | 界面共用 | M01-F01-P01 | 横屏沿用同一判定 | docs/01-product/modules/M01/feature-points.md | TC-M01-F01-P01 |
| M01-F01-P03 | 无影响 | — | 电脑壳不走手机底栏 | docs/01-product/modules/M01/feature-points.md | TC-M01-F01-P03 |
| M01-F02-P01 | 界面共用 | M01-F03-P02 | 添加不放在顶栏 | docs/01-product/modules/M01/feature-points.md | TC-M01-F03-P02 |
| M01-F02-P02 | 界面共用 | M01-F02-P03 | 搜索和标签在同一筛选区 | docs/01-product/modules/M01/feature-points.md | TC-M01-F02-P03 |
| M01-F02-P03 | 界面共用 | M02-F01-P04 | 筛选无命中走空列表文案 | docs/01-product/modules/M02/feature-points.md | TC-M02-F01-P04-02 |
| M01-F03-P01 | 界面共用 | M01-F03-P02 | 固定底栏承载主按钮 | docs/01-product/modules/M01/feature-points.md | TC-M01-F03-P02 |
| M01-F03-P02 | 界面共用 | M02-F01-P04 | 空态不再放第二个添加 | docs/01-product/modules/M02/feature-points.md | TC-M01-F03-P02-02 |
| M01-F03-P03 | 界面共用 | M03-F01-P03 | 更多进入回收站 | docs/01-product/modules/M03/feature-points.md | TC-M03-F01-P03 |
| M02-F01-P01 | 界面共用 | M02-F01-P02 | 摘要行不带密码 | docs/01-product/modules/M02/feature-points.md | TC-M02-F01-P02 |
| M02-F01-P02 | 数据共用 | M02-F02-P01 | 密码只留在详情原记录 | docs/01-product/modules/M02/feature-points.md | TC-M02-F02-P01 |
| M02-F01-P03 | 界面共用 | M02-F02-P01 | 点行打开含密码的详情 | docs/01-product/modules/M02/feature-points.md | TC-M02-F01-P03 |
| M02-F01-P04 | 界面共用 | M01-F03-P02 | 空态不重复主按钮 | docs/01-product/modules/M01/feature-points.md | TC-M01-F03-P02-02 |
| M02-F02-P01 | 无影响 | — | 详情展示不改变列表投影 | docs/01-product/modules/M02/feature-points.md | TC-M02-F02-P01 |
| M02-F02-P02 | 界面共用 | M03-F02-P04 | 移入回收站从详情进入确认 | docs/01-product/modules/M03/feature-points.md | TC-M03-F02-P04-02 |
| M02-F03-P01 | 无影响 | — | 编辑字号不改变列表字段 | docs/01-product/modules/M02/feature-points.md | TC-M02-F03-P01 |
| M02-F03-P02 | 无影响 | — | 取消不写库 | docs/01-product/modules/M02/feature-points.md | TC-M02-F03-P02 |
| M02-F03-P03 | 界面共用 | M02-F01-P01 | 保存成功后列表用新摘要 | docs/01-product/modules/M02/feature-points.md | TC-M02-F03-P03 |
| M03-F01-P01 | 状态共用 | M03-F03-P03 | 导入选择器期间不锁定 | docs/01-product/modules/M03/feature-points.md | TC-M03-F03-P03-02 |
| M03-F01-P02 | 状态共用 | M03-F03-P03 | 导出选择器期间不锁定 | docs/01-product/modules/M03/feature-points.md | TC-M03-F01-P02 |
| M03-F01-P03 | 界面共用 | M03-F02-P01 | 打开回收站摘要 | docs/01-product/modules/M03/feature-points.md | TC-M03-F02-P01 |
| M03-F01-P04 | 无影响 | — | 皮肤不改条目 | docs/01-product/modules/M03/feature-points.md | TC-M03-F01-P04 |
| M03-F02-P01 | 数据共用 | M02-F01-P02 | 回收站摘要同样不含密码 | docs/01-product/modules/M02/feature-points.md | TC-M02-F01-P02 |
| M03-F02-P02 | 界面共用 | M02-F02-P01 | 还原后可再进详情 | docs/01-product/modules/M02/feature-points.md | TC-M03-F02-P02 |
| M03-F02-P03 | 无影响 | — | 未确认不删除 | docs/01-product/modules/M03/feature-points.md | TC-M03-F02-P03-02 |
| M03-F02-P04 | 调用 | M02-F02-P02 | 详情动作进入确认 | docs/01-product/modules/M02/feature-points.md | TC-M02-F02-P02 |
| M03-F03-P01 | 界面共用 | M02-F02-P01 | 返回可关掉详情 | docs/01-product/modules/M02/feature-points.md | TC-M03-F03-P01 |
| M03-F03-P02 | 状态共用 | M01-F01-P01 | 锁定后不再显示手机列表 | docs/01-product/modules/M01/feature-points.md | TC-M03-F03-P02 |
| M03-F03-P03 | 状态共用 | M03-F01-P01 | 选择器例外留给导入 | docs/01-product/modules/M03/feature-points.md | TC-M03-F01-P01 |
