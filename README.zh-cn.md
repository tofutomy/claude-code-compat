# Claude Code Compat

[English](./README.md) | [简体中文](./README.zh-cn.md)

Claude Code Compat 是一个给 OpenCode 兼容宿主使用的兼容层。

它让这些宿主可以直接接入 Claude 风格的 MCP servers、plugins、skills、commands、agents 和 hooks，不用自己重写整套加载和适配逻辑。

## 包含内容

- Claude 风格 MCP 发现与转换
- plugin、skill 和 command 发现
- agent 加载与模型别名映射
- Claude 风格 hook 执行链
- 可直接加载的默认 PluginModule 入口

## 不包含内容

- team-mode
- background agents
- OpenClaw
- 与本 package 无关的内置工具扩展
- 不属于本 package 范围的 Anthropic 专用调优 hooks

## 安装

### 1. 安装 Bun

先按照 Bun 官方安装文档完成安装：

https://bun.sh/docs/installation

### 2. 如果你要使用 `git+https://` 安装，先安装 Git

如果你使用 `github:tofutomy/claude-code-compat` 这种 GitHub 简写安装，Bun 可以直接解析。

如果你使用 `git+https://github.com/tofutomy/claude-code-compat.git` 这种原始 Git URL 安装，请先确认你的环境已经安装 Git，并且命令行里可以直接使用。

Windows 下最直接的方式是安装 Git for Windows：

https://git-scm.com/download/win

### 3. 从 GitHub 安装 package

```bash
bun add github:tofutomy/claude-code-compat
```

也可以使用：

```bash
bun add git+https://github.com/tofutomy/claude-code-compat.git
```

宿主预期提供的 peerDependencies：

- @opencode-ai/plugin
- zod

## 在 OpenCode 中注册

安装完成后，把这个 package 加到你的 OpenCode 配置中：

```json
{
	"plugin": [
		"claude-code-compat"
	]
}
```

示例文件见 [examples/opencode.json](./examples/opencode.json)。

## 配置

默认插件入口会读取：

- 用户配置：OpenCode 配置目录中的 claude-code-compat.json 或 claude-code-compat.jsonc
- 项目配置：.opencode/claude-code-compat.json 或 .opencode/claude-code-compat.jsonc

项目配置会覆盖用户配置。

示例：

```jsonc
{
	"hooks": true,
	"commands": true,
	"skills": true,
	"agents": true,
	"mcp": true,
	"plugins": true,
	"mcp_override": {
		"websearch": false,
		"context7": true
	},
	"plugins_override": {
		"ralph-loop@claude-plugins-official": true,
		"playwright@claude-plugins-official": false
	}
}
```

行为摘要：

- `mcp` 是发现到的 MCP 的默认值
- `mcp_override` 会按名称覆盖 `mcp` 默认值
- `plugins` 是发现到的 plugin 作用域资产的默认值
- `plugins_override` 会按名称覆盖 `plugins` 默认值

建议：

- 优先按需加载，尽量把默认加载面收小。比较实用的默认策略是把 `mcp=false`、`plugins=false`，然后只通过 `mcp_override` 和 `plugins_override` 打开当前真正需要的项。

完整示例见 [examples/claude-code-compat.jsonc](./examples/claude-code-compat.jsonc)。

## 作为库使用

如果你的宿主想把这个 package 当作库来消费，而不是直接加载默认插件入口，可以使用这些命名导出：

```ts
import {
	createClaudeCodeCompatPluginModule,
	loadMcpConfigs,
	discoverInstalledPlugins,
	loadPluginCommands,
} from "claude-code-compat"
```

package 根入口刻意只暴露一小组稳定 API。内部 hooks、todo 存储辅助函数、session 状态以及其他底层实现细节，不属于公开的根 API。

## 开发

```bash
bun install
bun run validate
```

## Package 结构

```text
claude-code-compat/
├─ package.json
├─ tsconfig.json
├─ README.md
├─ LICENSE.md
├─ examples/
├─ docs/
└─ src/
	 ├─ index.ts
	 ├─ config/
	 ├─ hooks/
	 ├─ loaders/
	 ├─ plugin/
	 ├─ shared/
	 └─ types/
```

## 说明

- 运行时代码保持在 Node 兼容 API 上，不依赖 Bun 专属运行时特性。
- 默认导出的 PluginModule 使用固定 id `claude-code-compat`。
- 已经在 Windows 下对干净的独立副本执行过 `bun install` 和 `bun run validate` 验证。

## 文档

- [docs/getting-started.md](./docs/getting-started.md)
- [docs/configuration.md](./docs/configuration.md)
- [docs/publishing.md](./docs/publishing.md)