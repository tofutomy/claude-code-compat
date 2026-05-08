const CLAUDE_PLUGIN_ROOT_VAR = "${CLAUDE_PLUGIN_ROOT}"

export function resolvePluginPath(path: string, pluginRoot: string): string {
  return path.replace(CLAUDE_PLUGIN_ROOT_VAR, pluginRoot)
}

export function resolvePluginPaths<T>(value: T, pluginRoot: string): T {
  if (value == null) {
    return value
  }

  if (typeof value === "string") {
    return resolvePluginPath(value, pluginRoot) as T
  }

  if (Array.isArray(value)) {
    return value.map((item) => resolvePluginPaths(item, pluginRoot)) as T
  }

  if (typeof value === "object") {
    const resolvedEntries = Object.entries(value).map(([key, nestedValue]) => [
      key,
      resolvePluginPaths(nestedValue, pluginRoot),
    ])

    return Object.fromEntries(resolvedEntries) as T
  }

  return value
}