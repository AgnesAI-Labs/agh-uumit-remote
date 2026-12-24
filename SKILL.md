---
name: uumit-remote-access
description: 通过 UUMit 把本机网页开放给手机或另一台电脑：配置被开放的本地地址、完成扫码配对、选择可用范围，并在通道不可达时按状态排错。
---

# UUMit 远程访问

本插件让这台机器上已经运行的本机网页经 UUMit 通道被手机或另一台电脑打开：插件在
AGH 进程内连出到 UUMit，不监听公网端口，不在本机开放新的入口。

## 1. 先配置被开放的网页地址

插件只转发一个地址，由环境变量指定，包内不存任何地址或令牌：

| 变量 | 含义 |
| --- | --- |
| `UUMIT_TARGET_ORIGIN` | 要开放的本机网页地址，例如 `http://127.0.0.1:3080` |
| `UUMIT_API_BASE` | 可选。UUMit 平台入口，默认 `https://api.uumit.com` |
| `UUMIT_DEVICE_NAME` | 可选。这台设备在 UUMit 里显示的名字 |
| `UUMIT_LOCALE` | 可选。工具提示语言，`zh` 或 `en`；留空时跟随进程 LANG，再回退中文 |
| `UUMIT_INNER_AUTH` | 可选。转发到被代理网页时携带的 Cookie 头；被代理网页需要登录时填它，留空即匿名 |

改完环境变量要重启宿主进程才会生效。地址指向的是**已经在运行**的网页服务；插件本身不
启动这个服务，也不会替它鉴权。

## 2. 配对

调用工具 `uumit_remote_access`：

- `action=status`：当前状态、应用网址、谁能用、通道状态；
- `action=connect`：发起配对，返回 `verification_url` 与确认码；
- `action=manage`：UUMit 网页应用里的设备管理入口（改范围、邀请、断开）。

`action=connect` 之后，用浏览器打开 `verification_url` 登录 UUMit，核对网页上显示的
确认码与工具返回的 `connect_code` 一致，再点「是我」。确认前不要在别处输入这个码。

## 3. 谁能用

可用范围（仅自己 / 我和我邀请的人 / 所有人）与邀请、撤销授权都在 UUMit 侧管理。插件与
本机工具都不能替你改这个范围；Agent 只能报告当前范围，不能扩大它。

## 4. 排错

| 现象 | 处理 |
| --- | --- |
| 工具返回「尚未配置要开放的本机网页地址」（这是状态，不是错误） | 设置 `UUMIT_TARGET_ORIGIN` 后重启宿主进程，再调 `action=status` |
| `state` 一直是 `unpaired` | 再调一次 `action=connect`；确认这台机器能出站访问 UUMit |
| 通道 `state` 在 `connecting` 与 `reconnecting` 之间反复 | 出站 443/tls 被拦截；换网络或代理后重试，插件会自动退回 443 WSS |
| 工具提示未设置 `UUMIT_INNER_AUTH` | 被代理网页需要登录时设置该 Cookie 头，重启宿主后重试；否则可忽略 |
| 打开应用网址得到 403 | 当前账号不在可用范围内；请设备主人在 UUMit 侧调整 |
| 打开应用网址得到 503 | 本机网页服务没跑或地址写错；先在本机直接打开 `UUMIT_TARGET_ORIGIN` 验证 |
| 工具返回「操作没有成功：…」 | 按提示核对网络与 `UUMIT_API_BASE`，网络恢复后重试 |

本地状态文件位于 `$AGH_HOME/uumit-remote/`（目录 0700、文件 0600），其中
`credentials.json` 只放设备凭证与通道令牌，不要复制或提交。
