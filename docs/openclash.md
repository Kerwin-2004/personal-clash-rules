# OpenClash DNS 与分流检查

## 安装与生效

本仓库 INI 由订阅转换器生成规则与分组，不包含路由器的完整 DNS 配置。

1. 将转换器 `config=` 指向本仓库 `config/Custom_Clash.ini`，更新订阅；检查实际规则中 `Custom_Proxy_Domain`、`Custom_Proxy_Classical_IP` 位于各专用服务 GeoSite 规则之后、`GEOSITE,gfw` 之前。
2. 备份 `/etc/openclash/custom/openclash_custom_overwrite.sh`。把仓库同名脚本安装到此路径；如已有其他逻辑，合并后保留。脚本接收 OpenClash 生成的 YAML 路径，不要传入原始订阅文件。
3. 在插件中启用 Fake-IP、黑名单过滤、UDP 代理和绕过中国大陆 IP，使用 `198.18.0.1/16` 或与防火墙一致的地址池。重启 OpenClash，让其重新生成配置。最终 DNS 设置以运行配置为准；覆写脚本可以使界面显示与实际值不同。
4. 确认 dnsmasq 的唯一上游为 `127.0.0.1#7874`（7874 为常见值，以实际 OpenClash DNS 端口为准）、已设置 `no-resolv`；确认 TCP/UDP 53 重定向规则存在。不要把 Mihomo 的私有域名上游设为会转回它自身的本地 dnsmasq，否则会循环。

## 解析出口与直连例外

此钩子只处理 OpenClash，不能靠更新 INI 自动安装。要求存在 `🚀 手动选择`、`🤖 ChatGPT`、`🧠 Claude`、`✨ Gemini`（select）。监听端口、Fake-IP 模式和地址池由插件管理，不要只改运行 YAML。切换模式后清理客户端 DNS 缓存、重建旧连接。

| 查询 | 解析方式 |
| --- | --- |
| 国内 `geosite:cn` 兜底 | 并发查询 `223.6.6.6`、`119.29.29.29` 的 UDP 53 和阿里、腾讯直连 DoH，采用先返回的有效响应 |
| 可选 `oc-cn-domain`、Steam 内容缓存 `+.steamcontent.com`、无条件直连域名规则 | 直连阿里和腾讯 DoH |
| 苹果、微软、OneDrive、PT、学术 | 阿里和腾讯 DoH 通过各自业务组，Apple TV+ 仍按前置流媒体规则 |
| DNS 引导、代理节点、直连 HTTP 节点提供器 | 使用 `223.6.6.6`、`1.12.12.12` 的 HTTPS `/dns-query`，避免节点解析依赖代理本身 |
| `geosite:anthropic`、`anthropic.auth0.com`、`anthropic.com.cdn.cloudflare.net` | Cloudflare / Google DoH 通过 `🧠 Claude` |
| VRChat 登录、API、长连接、Photon 调度 | Cloudflare / Google DoH 通过 `🎮 VRChat` |
| VRChat 文件、地图、模型及资源 | 同一对海外 DoH 通过 `🎮 游戏平台` |
| 其他能从域名判断的代理业务 | 按实际 YAML 中的 `GEOSITE`、`DOMAIN`、`DOMAIN-SUFFIX` 和简单 `OR` 选择对应组 |
| 无专用策略的海外查询 | `1.1.1.1`、`8.8.8.8` 的 HTTPS `/dns-query` 经 `🚀 手动选择` |

**直连与代理分开解析。** `direct-nameserver` 使用阿里、腾讯直连 DoH，`direct-nameserver-follow-policy: false`，避免 DIRECT 拨号时借用手动组拿到远端 CDN。独立 DNS 查询仍按 `nameserver-policy`，五个业务组改变节点时，DoH 的出口跟随组，解析商不变。未命中专用策略的海外域名仍经手动组。已有真实 IP、缓存或应用自带 DNS 时不能保证重新解析。依赖私有 DNS 的网络应先合并专用策略或 hosts。

**普通 DNS 的边界。** 只有国内兜底增加普通 DNS，UDP 截断时可能重试 TCP 53；普通查询可被链路观察或修改，并非 DoH 失败才启用。仅需加密解析时把 `domestic` 改成原来的直连 DoH 列表。脚本不修改防火墙：已有外发 53 拒绝规则时，若要使用普通 DNS，按内核实际运行身份和两个目标 IP 限定放行，不要开放客户端转发、其他目的地址或 853。备用 dnsproxy 由路由器单独管理，此钩子不改变 OpenClash 关闭后的解析。

**Fake-IP 不等于每次都向上游发起 DNS 查询。** 客户端拿到占位地址后，代理还可以远端解析。仅有 IP、端口、正则或复合条件的规则不能完整映射为 DNS 策略。前置 `GEOIP,cn,no-resolve` 只处理已有真实 IP；不为未知域名额外触发解析。Tailscale 的控制与中继连接、Steam 内容下载保留直连，Steam 商店仍可选代理；MagicDNS 使用客户端的分割 DNS，不能把私有尾网域名交给公共 DNS。不要全局封锁 UDP 或 STUN 来代替浏览器 WebRTC 策略。

## 手动选择与三个独立 AI 组的回落

更新 INI 并重新转换订阅，再安装覆写。仅更新 INI 不会配置 DNS。覆写保留 `use` 和 `filter`，这四组都以 `REJECT` 为首项，只能直选节点。其他组仍可沿用原有策略。`empty-fallback` 仅处理整组为空，不能代替首项保护。

分别检查这四组的已选节点，原本跟随手动组的 AI 业务需重新直选节点；没有有效历史选择时需手动选定。不要用生产节点做删除实验。在隔离配置中改名并刷新提供器，即使还有其他节点也应回到 `REJECT`。同名节点更换服务器仍需另行检查实际出口。

`hcaptcha.com` 及其子域、`challenges.cloudflare.com` 沿用原有分流，不依赖 Claude 组。

## 同网段主路由绕过

旁路由不是所有客户端流量的必经设备。同一子网的客户端访问主路由 DNS 时直接进行二层通信，旁路由上的 53 端口劫持规则接触不到这类查询。即使客户端默认网关已经指向旁路由，也不能据此认为 DNS 已全部接管。

- 客户端/DHCP 下发的 DNS 应只包含旁路由地址，删除备用公网 DNS 和同网段主路由 DNS，避免旁路由故障时绕过。
- 如需全网强制，必须在实际主路由或网关上限制客户端的外部 DNS，或调整网络拓扑，使受控流量确实经过代理网关。仅在旁路由新增规则不能解决同网段直达主路由的问题。
- 应用自带 DoH、DoT、其他 VPN 和 IPv6 是额外路径，需要分别验证；53 劫持不能自动覆盖 HTTPS 上的 DNS。
- 若 IPv6 未完整代理，应检查主路由 RA/DHCPv6 下发；只关闭旁路由的 AAAA 返回不能控制同网段其他路由器的 IPv6 通告。

## 验证

从被代理客户端查询同一个海外域名，分别指定旁路由、公网 `8.8.8.8` 和同网段主路由。Fake-IP 模式下，前两者通常返回相同的 `198.18.0.0/16` 地址，表明这两个测试路径被接管；如果主路由返回真实公网地址，说明该路径绕过。Fake-IP 响应只证明查询被接管，不证明后续上游 DNS 一定走代理。

再对测试域名发送 TXT 查询，检查返回码（无 TXT 记录也可能正常），同时查看 Mihomo 连接记录或抓包：海外上游 DNS 应为到指定代理组的 HTTPS；国内兜底查询应只出现到配置地址的普通 DNS 和直连 DoH。测试代理域名时，结合防火墙计数以及各组 DoH 连接核对，注意排除后台流量。区分业务域名与节点/DNS 服务器引导查询，不要把国内域名使用国内解析器自动判断成泄露。公共测试站显示的解析器地区也不能单独证明路径，尤其是 Anycast DNS。

检查 `mtalk.google.com` 是否命中 `📢 谷歌FCM`，`clientservices.googleapis.com` 是否命中 `🇬 谷歌服务`；ChatGPT、Claude、Gemini 则命中各自的组。如果仍命中 `Custom_Proxy_Domain`，先检查是否更新了转换结果。如果命中更早的本地规则，要在 OpenClash 本地自定义规则中修改，仓库 INI 无法覆盖插件另行前置的规则。

Steam 商店直连超时而代理可用时，将 `🎮 Steam` 选择为 `🚀 手动选择`。本模板已把它设为新配置默认选项；国内下载仍由前置的 Steam CDN/游戏下载规则直连。不要把全部游戏和下载流量一起切到代理。

连通性测试应区分服务响应与网络故障。未携带认证的 OpenAI `/v1/models` 返回 401、Anthropic `/v1/messages` 的 GET 返回 405，均说明请求已到服务，不能当作 DNS 或节点失败；Claude 网页的 Cloudflare 挑战仍需在正常浏览器中验证。节点延迟测试可用不代表登录或地区限制已经通过。

已有 `DOMAIN-SUFFIX,openrouter.ai,DIRECT` 等本地例外会优先直连。如希望所有国外 AI 使用独立代理，应删除该例外或改为 `🤖 国外AI服务`。不要把私人主机 IP、节点凭据或订阅令牌提交进公开仓库。

## 订阅与连通性故障

节点提供器持续返回 HTTP 400，通常需检查原始订阅或转换 URL、参数与授权。规则 INI 和 DNS 覆写无法修复服务端拒绝；旧缓存中的节点仍能连接不等于订阅更新成功。保留缓存并在私有环境中修复原始链接，避免将私人订阅地址贴入仓库或日志。

日志里的节点连接超时与规则误命中应分别处理。先核对命中的策略链与节点，再测试节点和目标服务；健康检查成功不保证所有目标服务可用。国内 DoH 偶发超时也应独立验证，不能据此直接认定 DNS 泄露。
