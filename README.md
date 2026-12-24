# agh-uumit-remote

AGH 插件：不用安装额外的桌面客户端，在手机或另一台电脑上通过 [UUMit](https://uumit.com)
打开这台机器上的本机网页。

插件运行在 AGH 自己的进程里，直接连 UUMit 的通道，不下载、不启动任何其他程序，也不在
本机开放端口：出站连接由通道发起，回环代理只转发到你指定的本机地址。

## 要求

- AGH 宿主（插件接口 `^5.0.0`）。
- Node.js 22.19 及以上。
- 一个 UUMit 账号。
- 一个已经在运行的本机网页地址（例如 `http://127.0.0.1:3080`）。

## 配置

| 环境变量 | 含义 |
| --- | --- |
| `UUMIT_TARGET_ORIGIN` | 必填。要开放的本机网页地址 |
| `UUMIT_API_BASE` | 可选。UUMit 平台入口，默认 `https://api.uumit.com` |
| `UUMIT_DEVICE_NAME` | 可选。设备在 UUMit 里显示的名字 |
| `UUMIT_LOCALE` | 可选。工具提示语言，`zh` 或 `en`；留空时跟随进程 LANG，再回退中文 |
| `UUMIT_INNER_AUTH` | 可选。转发到被代理网页时携带的 Cookie 头（该网页自己的登录态），留空即匿名访问 |

本地状态位于 `$AGH_HOME/uumit-remote/`（目录 0700、文件 0600）；`credentials.json` 只放
设备凭证与通道令牌，不要复制、提交或写进日志。

## 用法

插件注册一个工具 `uumit_remote_access`：

- `action=status`：查看连接状态、应用网址、谁能用与通道状态；省略 `action` 时默认执行它；
  **未配置 `UUMIT_TARGET_ORIGIN` 时也能用**，它会照实报告「尚未配置」、本机已保存的配对状态与下一步；
- `action=connect`：发起配对，返回确认链接与确认码；
- `action=manage`：UUMit 网页应用里的设备管理入口（改范围、邀请、断开）。

另附技能 `uumit-remote-access`，说明配置、配对与排错步骤。未配置地址属于一种状态而不是
失败：`status`、`manage` 与未配置时的 `connect` 都返回可读的说明文本并附带下一步，不会
抛异常；只有 UUMit 不可达或参数非法时才返回错误结果。

## 与上游的差异

上游依赖宿主侧栏与宿主 HTTP 路由注册来完成配对面板和本机管理页。AGH 插件表面没有这两项，
因此本移植保留通道、通道协议与回环代理的完整实现，把「被开放的网页」改为显式配置，并把
配对、状态与授权说明收敛到工具与技能里。宿主签发回环登录凭据的能力同样
不存在，因此转发凭据改为显式配置 `UUMIT_INNER_AUTH`；未配置时匿名转发，工具状态里会明确提示。
本机不提供管理页，管理动作只指向 UUMit 网页应用。

## 许可

MIT，见 [LICENSE](LICENSE)。上游项目与作者信息保留在 `package.json` 中。
