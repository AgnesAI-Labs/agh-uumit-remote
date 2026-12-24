// 宿主侧与 Agent 工具使用的中英文文案（对应上游 0.2.2 的 src/i18n.js）。
// 上游从宿主设置读取界面语言；AGH 插件表面没有宿主语言服务，因此这里的语言顺序是：
// 显式配置（config.locale / UUMIT_LOCALE）→ 进程 LANG/LC_ALL → 中文。
// 工具结果在 Node 侧生成，不依赖任何浏览器端字典。

const TEXT = {
  zh: {
    'tier.private': '仅自己',
    'tier.granted': '我和我邀请的人',
    'tier.public': '所有人',
    'tier.disabled': '关闭',
    'tool.pairing': '请在浏览器打开确认页登录 UUMit，核对网页上的连接码 {code} 后点「是我」。',
    'tool.revoked': '这台电脑已在 UUMit 上被移除，可以重新连接。',
    'tool.unpaired': '这台电脑还没有连到 UUMit。',
    'tool.connected': '已连接。应用网址 {url}，现在「{who}」可以打开。要改谁能用，请登录 {web} 管理。',
    'tool.generatingUrl': '（还在生成）',
    'tool.connecting': '已连接，正在把本机网页登记到 UUMit。',
    'tool.manage': '在 UUMit 网页应用管理这台设备：{web}。登录后可以修改「谁能用」、管理邀请与授权，或断开这台电脑。',
    'tool.noLocalPage': '本机不提供管理页：AGH 插件表面没有宿主 HTTP 路由注册接口，请只在上面的 UUMit 页面操作。',
    'tool.failed': '操作没有成功：{error}。下一步：确认这台机器能访问 UUMit（默认 {api}）；网络受限时可设置 UUMIT_API_BASE 指向可用入口后重试。',
    'tool.badAction': '调用方式不对：action 只能是 status、connect 或 manage。',
    'tool.innerAuthNote': '提示：未设置 UUMIT_INNER_AUTH，转发到被代理网页的请求不带凭据；若该网页需要登录才能打开，请按 README 配置后再试。',
    'tool.localUnpaired': '配对状态：本机还没有连到 UUMit，没有已保存的设备凭证。',
    'tool.localPaired': '配对状态：本机保存着 UUMit 设备凭证（{device}），配对仍然有效；配置好地址后调用 action=connect 即可恢复通道。',
    'tool.connectNeedsTarget': '没有开始配对：先按下述步骤配置要开放的本机网页地址，再调用 action=connect。',
    'tool.unconfigured': [
      '尚未配置要开放的本机网页地址：环境变量 UUMIT_TARGET_ORIGIN 为空。',
      '',
      '下一步：',
      '1. 取到这台机器上要远程访问的网页地址（形如 http://127.0.0.1:3080）；',
      '2. 在启动 AGH 的环境里导出 UUMIT_TARGET_ORIGIN=<该地址>；',
      '3. 重新调用本工具，action=connect 发起配对。',
      '',
      '远程访问只转发这个地址上的 HTTP 请求；插件不监听公网端口，出站连接全部由通道发起。',
    ].join('\n'),
  },
  en: {
    'tier.private': 'Only me',
    'tier.granted': 'Me and people I invited',
    'tier.public': 'Everyone',
    'tier.disabled': 'Off',
    'tool.pairing': 'Open the confirmation page in a browser and sign in to UUMit, check that the connection code is {code}, then click "It\'s me".',
    'tool.revoked': 'This computer was removed from UUMit. You can reconnect.',
    'tool.unpaired': 'This computer is not connected to UUMit yet.',
    'tool.connected': 'Connected. App URL: {url}. "{who}" can open it now. To change who can use it, sign in at {web} to manage it.',
    'tool.generatingUrl': '(still generating)',
    'tool.connecting': 'Connected. Registering this machine\'s web endpoint on UUMit.',
    'tool.manage': 'Manage this device in the UUMit web app: {web}. After signing in you can change who can use it, manage invitations and grants, or disconnect this computer.',
    'tool.noLocalPage': 'There is no local management page: AGH plugin surfaces provide no host HTTP route registration, so manage it only on the UUMit page above.',
    'tool.failed': 'The action did not succeed: {error}. Next step: confirm this machine can reach UUMit (default {api}); on a restricted network, set UUMIT_API_BASE to a reachable endpoint and try again.',
    'tool.badAction': 'Invalid call: action must be status, connect or manage.',
    'tool.innerAuthNote': 'Note: UUMIT_INNER_AUTH is not set, so proxied requests carry no credentials. If the target page requires a sign-in, configure it as described in the README and try again.',
    'tool.localUnpaired': 'Pairing: this machine is not connected to UUMit yet, with no saved device credential.',
    'tool.localPaired': 'Pairing: this machine still holds a UUMit device credential ({device}), so the existing pairing is valid; once the endpoint is configured, call action=connect to bring the tunnel back.',
    'tool.connectNeedsTarget': 'Pairing did not start: configure the local web endpoint as described below, then call action=connect again.',
    'tool.unconfigured': [
      'No local web endpoint to expose is configured: the UUMIT_TARGET_ORIGIN environment variable is empty.',
      '',
      'Next steps:',
      '1. Find the web endpoint on this machine that should be reachable remotely (for example http://127.0.0.1:3080);',
      '2. Export UUMIT_TARGET_ORIGIN=<that endpoint> in the environment that starts AGH;',
      '3. Call this tool again with action=connect to start pairing.',
      '',
      'Remote access only forwards HTTP requests to that endpoint; the plugin never listens on a public port and opens only outbound tunnel connections.',
    ].join('\n'),
  },
}

/** 语言标签归一为插件支持的两种语言；非中文一律英文，与上游 0.2.2 的 normalizeLocale 一致。 */
export function normalizeLocale(raw) {
  const s = String(raw || '').toLowerCase()
  if (s === 'zh' || s.startsWith('zh-') || s.startsWith('zh_')) return 'zh'
  return 'en'
}

/** 从进程环境推断语言：LANG / LC_ALL 里的语言段，推断不出时返回 null。 */
export function localeFromEnv(env = process.env) {
  for (const key of ['LC_ALL', 'LC_MESSAGES', 'LANG']) {
    const value = typeof env?.[key] === 'string' ? env[key].trim() : ''
    if (!value) continue
    const tag = value.split('.')[0].split('@')[0]
    if (/^zh/i.test(tag)) return 'zh'
    if (/^en/i.test(tag)) return 'en'
  }
  return null
}

/** 语言顺序：显式配置 → 进程环境 → 中文（与上游无宿主语言偏好时的回退一致）。 */
export function resolveLocale(configured, env = process.env) {
  const explicit = typeof configured === 'string' ? configured.trim() : ''
  if (explicit) return normalizeLocale(explicit)
  return localeFromEnv(env) || 'zh'
}

export function translate(locale, key, params) {
  const lang = normalizeLocale(locale)
  let value = TEXT[lang][key]
  if (value === undefined) value = TEXT.zh[key]
  if (value === undefined) return key
  if (!params) return value
  return String(value).replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match)
}

export function makeT(locale) {
  return (key, params) => translate(locale, key, params)
}
