# 会话交接与项目速览

本文档面向新开的 VS Code/Copilot 会话，目标是在最短时间内说明这个仓库是什么、主入口在哪里、目录各自负责什么、最近哪些语义已经变化，以及下一次接手时应该先看哪里。

## 一句话理解项目

- 仓库路径：F:/AI/claude-code-compat
- 包名：claude-code-compat
- 项目定位：给 OpenCode 兼容宿主使用的兼容层，让宿主能直接加载 Claude 风格的 MCP、plugins、skills、commands、agents 和 hooks
- 运行形态：既能作为默认导出的 PluginModule 被宿主直接加载，也暴露一小组稳定库 API 供外部调用

## 先看哪里

如果是第一次接手，建议先按下面顺序读：

1. [README.zh-cn.md](../README.zh-cn.md)
2. [src/index.ts](../src/index.ts)
3. [src/plugin/server.ts](../src/plugin/server.ts)
4. [src/plugin/default-config-handler.ts](../src/plugin/default-config-handler.ts)
5. [src/hooks/claude-code-hooks-hook.ts](../src/hooks/claude-code-hooks-hook.ts)
6. [docs/configuration.md](./configuration.md)

这条路径基本对应真实运行链：包根导出 -> 插件工厂 -> 默认配置注入 -> hooks 链挂接。

## 顶层结构

### 1. 包根与发布面

- [package.json](../package.json)
- [src/index.ts](../src/index.ts)
- [script/run-package-tests.ts](../script/run-package-tests.ts)

这里决定三件事：

- npm 包公开导出什么
- 构建、测试、validate 怎么跑
- 默认导出的 PluginModule 如何组装

当前包根公开 API 已经收敛，只承诺少量稳定入口，不鼓励外部直接引用内部 helper。

### 2. 配置层

- [src/config/schema.ts](../src/config/schema.ts)
- [src/config/load-config.ts](../src/config/load-config.ts)
- [src/config/file-config.ts](../src/config/file-config.ts)

职责拆分很明确：

- schema.ts 只定义合法配置结构
- load-config.ts 负责从宿主对象或 claude_code 子配置里解析配置，并在非法输入时记录日志后回退为空对象
- file-config.ts 负责读取用户级和项目级配置文件，并做“项目覆盖用户”合并

### 3. 默认运行时组装层

- [src/plugin/server.ts](../src/plugin/server.ts)
- [src/plugin/default-config-handler.ts](../src/plugin/default-config-handler.ts)
- [src/plugin/interface.ts](../src/plugin/interface.ts)

这里是最值得记住的一层：

- server.ts 负责把“读取配置 + 创建 hooks”包装成宿主可加载的 Plugin / PluginModule
- default-config-handler.ts 负责把 commands、skills、agents、mcp 等兼容能力注入到宿主配置里
- interface.ts 负责和宿主 hooks 结构对接

### 4. hooks 运行链

- [src/hooks/index.ts](../src/hooks/index.ts)
- [src/hooks/claude-code-hooks-hook.ts](../src/hooks/claude-code-hooks-hook.ts)
- [src/hooks/dispatch-hook.ts](../src/hooks/dispatch-hook.ts)
- [src/hooks/handlers/chat-message-handler.ts](../src/hooks/handlers/chat-message-handler.ts)
- [src/hooks/handlers/tool-execute-before-handler.ts](../src/hooks/handlers/tool-execute-before-handler.ts)
- [src/hooks/handlers/tool-execute-after-handler.ts](../src/hooks/handlers/tool-execute-after-handler.ts)
- [src/hooks/handlers/session-event-handler.ts](../src/hooks/handlers/session-event-handler.ts)
- [src/hooks/handlers/pre-compact-handler.ts](../src/hooks/handlers/pre-compact-handler.ts)

这部分承接 Claude 风格 hooks。当前固定支持的 hook 名称定义在 [src/hooks/index.ts](../src/hooks/index.ts)。

可以把这一层理解成：

- claude-code-hooks-hook.ts 负责把宿主事件接进来
- dispatch-hook.ts 负责把不同事件分发到对应 handler
- handlers 目录里的文件分别处理具体事件类型

### 5. 发现与加载层

- [src/loaders/mcp/loader.ts](../src/loaders/mcp/loader.ts)
- [src/loaders/plugins/discovery.ts](../src/loaders/plugins/discovery.ts)
- [src/loaders/plugins/loader.ts](../src/loaders/plugins/loader.ts)
- [src/loaders/agents/loader.ts](../src/loaders/agents/loader.ts)

这一层负责把 Claude 风格资源变成宿主可消费的数据结构：

- mcp loader 负责读取多个 .mcp.json 文件、做 scope 过滤、disabled 处理和格式转换
- plugins discovery 负责扫描已安装 plugins、应用启用规则、过滤 cwd
- plugins loader 负责从已发现 plugins 中提取 commands、skills、agents 和 plugin MCP servers
- agents loader 负责读取 Agent 定义并处理模型别名映射

### 6. shared 与 types

- [src/shared](../src/shared)
- [src/types](../src/types)

shared 里主要是跨模块复用的小工具，比如日志、路径、JSONC、frontmatter、model 归一化；types 里则放对外或跨层共用的类型。

## 真实运行链

从宿主加载到兼容能力真正注入，大致会走这条链：

1. 宿主加载 [src/index.ts](../src/index.ts) 的默认导出
2. 默认导出来自 [src/plugin/server.ts](../src/plugin/server.ts) 里的 createClaudeCodeCompatPluginModule
3. server.ts 先调用 [src/config/file-config.ts](../src/config/file-config.ts) 读用户级 / 项目级文件配置
4. 再调用 [src/config/load-config.ts](../src/config/load-config.ts) 把宿主传入配置和文件配置合并成最终配置
5. createHooks 阶段同时挂两类能力：
   - [src/plugin/default-config-handler.ts](../src/plugin/default-config-handler.ts) 注入 commands、skills、agents、mcp
   - [src/hooks/claude-code-hooks-hook.ts](../src/hooks/claude-code-hooks-hook.ts) 注册 Claude 风格 hooks 链

如果只是查“某个配置项最后在哪里生效”，通常先从 default-config-handler.ts 往下追，再看对应 loader。

## 当前最重要的配置语义

这是新会话最容易误解、也最值得先记住的一点。

### 1. plugins 与 plugins_override

- `plugins` 表示默认值，不是“开启 override 的总开关”
- `plugins_override` 表示按 plugin 名称覆盖默认值
- 规则是：没出现在 override 里的 plugin 走 `plugins` 默认值，出现在 override 里的走 override 值

这套语义当前主要落在：

- [src/plugin/default-config-handler.ts](../src/plugin/default-config-handler.ts)
- [src/loaders/plugins/discovery.ts](../src/loaders/plugins/discovery.ts)
- [src/loaders/plugins/types.ts](../src/loaders/plugins/types.ts)

### 2. mcp 与 mcp_override

- `mcp` 现在也和 `plugins` 一样，表示默认值
- `mcp_override` 表示按 MCP 名称覆盖默认值
- 旧字段 `disabled_mcps` 已移除
- 规则同样是：没出现在 override 里的 MCP 走 `mcp` 默认值，出现在 override 里的走 override 值
- `mcp_override[name] = true` 可以覆盖 `.mcp.json` 里的 `disabled: true`

这套语义当前主要落在：

- [src/config/schema.ts](../src/config/schema.ts)
- [src/plugin/default-config-handler.ts](../src/plugin/default-config-handler.ts)
- [src/loaders/mcp/loader.ts](../src/loaders/mcp/loader.ts)

配置说明和示例也已经同步更新：

- [docs/configuration.md](./configuration.md)
- [examples/claude-code-compat.jsonc](../examples/claude-code-compat.jsonc)
- [README.md](../README.md)
- [README.zh-cn.md](../README.zh-cn.md)

## 最近值得记住的实现状态

### 1. 配置解析失败不会中断插件加载

- [src/config/load-config.ts](../src/config/load-config.ts)

schema 校验失败时只记录日志并回退为空对象，不抛异常。这说明当前项目偏“兼容接入优先”，不是“配置严格失败即终止”。

### 2. 文件配置是用户级 + 项目级叠加

- [src/config/file-config.ts](../src/config/file-config.ts)

读取顺序是：

- 用户配置目录下的 claude-code-compat.json / jsonc
- 项目目录下的 .opencode/claude-code-compat.json / jsonc

最终由项目配置覆盖用户配置。

### 3. 包根导出面已收敛

- [src/index.ts](../src/index.ts)

当前包根公开的是默认插件模块、配置 schema/解析、MCP loader、plugin discovery、plugin commands 等少量稳定 API。内部 hooks、todo、session state 等不再承诺为根导出的一部分。

### 4. 测试入口已统一

- [package.json](../package.json)
- [script/run-package-tests.ts](../script/run-package-tests.ts)

常规测试走 bun run test，validate 走 typecheck + test + build + npm pack --dry-run。测试文件自动发现自 src/**/*.test.ts，并按脚本顺序执行。

## 推荐的排查入口

### 配置不生效

优先看：

1. [src/config/file-config.ts](../src/config/file-config.ts)
2. [src/config/load-config.ts](../src/config/load-config.ts)
3. [src/plugin/default-config-handler.ts](../src/plugin/default-config-handler.ts)

### MCP 行为不对

优先看：

1. [src/loaders/mcp/loader.ts](../src/loaders/mcp/loader.ts)
2. [src/loaders/mcp/transformer.ts](../src/loaders/mcp/transformer.ts)
3. [src/plugin/default-config-handler.ts](../src/plugin/default-config-handler.ts)

### plugin、command、skill、agent 行为不对

优先看：

1. [src/loaders/plugins/discovery.ts](../src/loaders/plugins/discovery.ts)
2. [src/loaders/plugins/loader.ts](../src/loaders/plugins/loader.ts)
3. [src/plugin/default-config-handler.ts](../src/plugin/default-config-handler.ts)

### hooks 链行为不对

优先看：

1. [src/hooks/claude-code-hooks-hook.ts](../src/hooks/claude-code-hooks-hook.ts)
2. [src/hooks/dispatch-hook.ts](../src/hooks/dispatch-hook.ts)
3. [src/hooks/handlers](../src/hooks/handlers)

## 当前已验证过的结果

本轮和当前结构强相关的定向测试已通过：

- bun test src/plugin/default-config-handler.test.ts src/plugin/default-config-handler.disabled-mcps.test.ts src/config/file-config.test.ts src/loaders/mcp/loader.test.ts

覆盖内容包括：

- 文件配置读取与覆盖
- default config handler 对 mcp / plugins 默认值与 override 的透传
- mcp loader 对 `mcp=false + override=true` 的处理
- override=true 覆盖 `.mcp.json` 里 `disabled: true` 的行为

历史上还确认过：

- bun run test 可通过
- bun run validate 可通过
- bun x tsc -p tsconfig.test.json --noEmit 可通过

如果新会话里要动更大范围逻辑，建议先重新跑一次 bun run validate，再继续改。

## 新会话建议起手问题

如果下一个会话没有明确任务，最稳妥的起手方式是先回答下面三个问题：

1. 这次要动的是配置层、loader 层，还是 hooks 层
2. 目标行为是“宿主配置不对”，还是“发现/加载后的运行结果不对”
3. 有没有现成测试能先复现问题，或者至少能做最窄验证

## 可以直接复制给新会话的最短上下文

```md
仓库是 F:/AI/claude-code-compat。

这是一个给 OpenCode 兼容宿主使用的兼容层，默认导出 PluginModule，也暴露少量稳定库 API。

先看：README.zh-cn.md -> src/index.ts -> src/plugin/server.ts -> src/plugin/default-config-handler.ts -> docs/configuration.md。

当前最关键的配置语义：
- plugins 是默认值，plugins_override 按名称覆盖默认值
- mcp 是默认值，mcp_override 按名称覆盖默认值
- disabled_mcps 已移除
- override=true 可以显式启用某个 MCP，即使 .mcp.json 里有 disabled: true

定位问题时：
- 配置问题先看 src/config
- MCP 问题先看 src/loaders/mcp/loader.ts
- plugin/command/skill/agent 问题先看 src/loaders/plugins 和 src/plugin/default-config-handler.ts
- hooks 问题先看 src/hooks/claude-code-hooks-hook.ts 和 src/hooks/handlers

本轮定向测试已通过：
bun test src/plugin/default-config-handler.test.ts src/plugin/default-config-handler.disabled-mcps.test.ts src/config/file-config.test.ts src/loaders/mcp/loader.test.ts
```