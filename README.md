# 默认展开思考

[English](README.en.md) | **简体中文**

一个 DeepSeek Harness（DSH）bundle：对话里的每条「思考」行默认展开，不必逐条点击就能读到模型的推理内容；点击某一行仍然可以折叠。

## 它解决什么

DSH 的对话把每一段 assistant reasoning 渲染成一条收起的 Think 行，默认需要点击展开。本插件在行出现时自动展开一次：从历史会话恢复的行同样适用，长会话按帧分批展开，不阻塞界面。

## 安装

1. 需要 **DeepSeek Harness 0.3.0-rc.2 或更高版本**。
2. 在 DSH 中打开 **Plugins**，选择 **Add plugin**，选中本仓库目录。
3. 启用名为「默认展开思考」的行（英文界面为 *Expand thinking by default*）。

停用或移除这一行即可恢复 DSH 的默认行为；插件不保存任何设置。

## 行为细节

- 行出现即展开一次，已展开的行不会被重复点击。
- 你手动折叠某一行后，它保持折叠，直到对话重新渲染该轮次（例如完成的一轮被折叠再展开）。
- 长会话恢复时按动画帧分批展开（每帧最多 12 行），避免一次性展开卡住界面。
- 只改变展示，不读取会话内容，也不向外发送任何数据。

## 实现原理

DSH 的 Think 行使用共享的 disclosure 组件，展开状态是组件内部的，没有可由 Host 设置的偏好，所以插件从展示层入手。Client 侧用 `MutationObserver` 监听对话 DOM：

- 识别 `[data-variant="think"] [data-disclosure-row][aria-expanded="false"]` 行；
- 用 `WeakSet` 记录已处理的行，每条点击一次；
- 每帧最多处理 12 行，剩余的行留到下一帧。

卸载时断开 observer、取消待执行的动画帧，界面立即恢复原状。

## 兼容性与限制

- 依赖现有行的可访问性属性（`data-variant="think"`、`data-disclosure-row`、`aria-expanded`）。DSH 若改名这些属性，插件会失效；移除插件始终是安全的。
- 每行只展开一次：对话保持挂载的行被折叠后不会自动再展开。
- 仅影响展示层，不改写正文、不改变会话数据。

## 目录结构

```
index.js            Host 入口（空实现）
client.js           Client 模块，负责展开逻辑
cordis.patch.yml    bundle 的 loader patch
package.json        bundle 清单
locale/             中英文标题与描述
icon.svg            插件图标
```

## 许可证

[MIT](LICENSE)
