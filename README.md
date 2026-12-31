# Personal Clash Rules

基于 [Aethersailor Custom OpenClash Rules](https://github.com/Aethersailor/Custom_OpenClash_Rules) 的 [Full 模板](https://github.com/Aethersailor/Custom_OpenClash_Rules/blob/main/cfg/Custom_Clash_Full.ini)，提供 AI 独立分流、影音合并、真实节点选择和每日上游同步。

本项目保存 SubConverter INI 规则模板。使用时需要自行提供订阅，仓库不保存私人订阅、节点凭据或访问令牌。

## 功能

- **AI 分流**　Codex 随 ChatGPT，Claude Code 随 Claude，Gemini 独立，Muse 和 Meta AI 随 Meta。GitHub Copilot、Cursor、Windsurf、Kiro、OpenRouter、Perplexity、Poe、Grok、Manus、Hugging Face、Vercel AI Gateway 和 v0 共用 `🤖 国外AI服务`。
- **AI 匹配边界**　对照 [VPSDance](https://github.com/VPSDance/ai-proxy-rules/tree/main/rules/clash)、[GitHub](https://docs.github.com/en/copilot/reference/allowlist-reference) 和 [Kiro](https://kiro.dev/docs/privacy-and-security/firewalls/) 补充专用主机。Grok 先于 X，Copilot 先于 GitHub。[Notion MCP](https://developers.notion.com/docs/get-started-with-mcp) 的 `mcp.notion.com` 走国外 AI。共用工作区域名的 AI 请求和普通文档无法按域名区分，同样保留 GitHub API、AWS、Vercel 托管和公共验证服务原有分流。
- **首次启用请检查 `🚀 手动选择`、`🤖 ChatGPT`、`🧠 Claude`、`✨ Gemini`**：首项为 `REJECT`，其余为真实节点，不按国家或节点名筛选。没有有效历史选择时须自行选定节点，不会自动切到手动组、自动组或其他节点。这三个 AI 组不随手动组切换。其他业务组保留原有选项，选择自动组时仍会自动切换。节点同名但实际出口变化不在保护范围内。
- **AI 分组顺序**：`🤖 ChatGPT` → `🧠 Claude` → `✨ Gemini` → `🤖 国外AI服务`；新增个人 AI 组按 `custom/groups_extra.txt` 中的顺序紧随 ChatGPT。
- **默认出口**：`🌍 国外域名` 和 `🐟 漏网之鱼` 默认选择 `🚀 手动选择`，`🔀 非标端口` 默认选择 `🐟 漏网之鱼`。这些设置由 `custom/groups_override.txt` 持续覆盖；客户端已记住的历史选择需要在客户端手动切换。
- **直连优先**　已知大陆 IP（不强制查 IP）、Tailscale 公共控制和中继域名、`steamcontent.com` 在专用业务规则前匹配。MagicDNS 仍交给客户端的 Tailscale。
- **游戏**　`category-games-cn` 和 `category-games@cn`、Steam CDN 及平台下载规则优先直连。Steam 商店保留独立组，海外游戏按 `category-games-!cn` 进入 `🎮 游戏平台`，先于微软服务匹配 Xbox。两个组都默认跟随手动选择。
- **VRChat**　`🎮 VRChat` 处理登录和 API（`api.vrchat.cloud`）、长连接（`pipeline.vrchat.cloud`）、Photon 调度（`ns.photonengine.io`）及公网 UDP 目标端口 27001、27002。`files.vrchat.cloud`、`file-variants.vrchat.cloud` 和 `assets.vrchat.com` 的资源下载走 `🎮 游戏平台`。VRChat 组默认跟随游戏平台，要分开出口，请为它单独选择另一条支持 UDP 的线路。请移除覆盖上述域名和端口的旧前置规则。规则适用于所有设备，其他游戏使用相同端口或 Photon 主机时也会命中。
- **测速**　国内测速站点优先直连。国外测速站点跟随 `🚀 测速工具`，默认直连，可在组内选择要测试的节点。
- **自动选择**　按节点名称排除流量提示、过期、失效、福利、临时和试用节点。手动选择仍列出全部节点。
- **国内 AI 直连**：使用 `GEOSITE,category-ai-cn`，不显示国内 AI 策略组。
- **通讯和社交**　Zoom、Talkatone、Teams、Line、Signal、Slack 等共用 `💬 即时通讯`。Talkatone 只匹配专用域名，避免误收 Cohere、IP 查询和广告服务。Telegram、Discord 和 Meta 各自独立。社交媒体补充 Reddit、Pinterest、Tumblr 和 Snapchat。
- **Meta 系**　`Ⓜ️ Meta` 默认跟随 `🚀 手动选择`。如需让 Muse、登录接口和其他 Meta 服务共用固定出口，请在组内直接选择一个节点。[`GEOSITE,meta`](https://github.com/v2fly/domain-list-community/blob/master/data/meta) 覆盖 Facebook、Instagram、Threads、WhatsApp、Messenger、Oculus 和 Meta AI。域名规则优先于上游直连补充、即时通讯、社交媒体和国外 AI。Facebook IP 也归此组，X 仍走 `🌐 社交媒体`。
- **Meta 域名补充**　对照 [MetaCubeX](https://github.com/MetaCubeX/meta-rules-dat/blob/meta/geo/geosite/classical/meta.yaml)、[NodeSeek 社区清单](https://www.nodeseek.com/post-1152168-1) 和 [VPSDance](https://github.com/VPSDance/ai-proxy-rules/blob/main/rules/clash/meta-ai.yaml)，显式匹配 `muse.ai`、`museai.com`、`ecto1.ai`、`ecto1usercontent.com`、`llamameta.net` 及其子域名，并精确匹配 `node.hatch.one`。主分类随客户端 GeoSite 数据更新，补充项由生成脚本维护。
- **开发与容器**　GitHub、GHCR、Docker、Quay、GitLab 和 PyPI 共用 `🌍 国外域名`。国内开发站点和国内下载域名优先直连。
- **国外媒体**　新闻、海外电视、Twitch 和 ABEMA 归入 `🌎 国外媒体`。Twitch 和 ABEMA 专用 CDN 优先于通用直连补充。国内新闻、视频站点直连。
- **电商和支付**　补充亚马逊海外零售站点，区分中国站及 AWS。国内电商域名直连，PayPal 和加密货币保持独立。
- **流媒体合并**：奈飞、迪士尼、HBO、PrimeVideo、AppleTV+、Spotify 合并为 `🎥 流媒体` 组，规则位于 `🍎 苹果服务` 之前（`apple` 分类含 `apple-tvplus`）。YouTube、TikTok、Emby、Bahamut 保持独立。
- **Google 学术归入谷歌服务**：在 `📚 学术资源` 之前插入 `GEOSITE,google-scholar`，Google 学术走 `🇬 谷歌服务`；其余学术域名仍由 `📚 学术资源`（Google Scholar 以外的 IEEE、ACM、出版平台等）处理。
- **专用分组优先**：上游 `Custom_Proxy_Domain` 与 `Custom_Proxy_Classical_IP` 代理补充移至专用服务 GeoSite 规则之后、GFW 兜底之前，避免 Google FCM 等服务提前落到手动选择组。原有直连补充保持优先。
- **真实节点选择**：删除国家/地区、`🌐 其他地区`、`🐢 低倍率节点` 和 `🏠 家宽节点` 策略组及其入口；常规选择组通过 `.*` 展开订阅中的真实节点，其余策略选项的相对顺序遵循上游。
- **Bing 归入微软服务**：删除上游 `🤖 Copilot` 组与规则，`bing` 由 `Ⓜ️ 微软服务` 接管。
- **上游规则同步**：其他服务的分流规则和远程规则地址沿用 Full 模板，每次更新重新应用个人设置。

`anthropic`、`google-deepmind`、`openai` 等分类同时属于 `category-ai-!cn`，因此单列规则必须位于该聚合规则之前。NotebookLM 按 `google-deepmind` 分类进入 Gemini 组。

## 使用

将订阅转换器的 `config=` 参数指向以下配置地址，并按转换器要求进行 URL 编码：

```text
https://raw.githubusercontent.com/Kerwin-2004/personal-clash-rules/main/config/Custom_Clash.ini
```

在转换器的 `url=` 参数中填写自己的订阅链接。生成的 INI 是规则模板，不能直接作为 Clash 节点订阅使用。私人订阅及转换后的节点配置请仅在本地或可信的私有环境中保存。

## OpenClash：DNS 持久覆写与旁路由检查

[`config/openclash_custom_overwrite.sh`](config/openclash_custom_overwrite.sh) 是 OpenClash 的最终配置覆写钩子，适用于本仓库模板。使用方法与检查步骤见 [OpenClash DNS 与分流检查](docs/openclash.md)。请在 OpenClash 中启用 Fake-IP 和绕过中国大陆 IP。脚本从业务规则提取分组 DoH 策略，境外默认解析经 `🚀 手动选择`，国内 `geosite:cn` 兜底并发使用普通 DNS 与直连 DoH；实际 DIRECT 拨号、节点引导和 Steam 内容 CDN 使用直连 DoH。它替换旧的节点 DNS 策略并移除明文 fallback，保留插件监听端口、Fake-IP 排除项与 IPv6 设置。

INI 只控制分流规则，不能控制路由器 DNS、客户端 DNS 或同网段主路由。更新订阅后还需安装/合并这个钩子并检查客户端网络设置。已有同名钩子应先备份并合并；最终覆写的 DNS 策略优先于插件页面显示的 DNS 开关。私有域名的自定义 nameserver-policy 如有需要也须合并。

## Clash Verge Rev：可选 Mihomo DNS 扩展

1. 用上面的 INI 转换订阅，确认存在 手动、自动、ChatGPT、Claude 和 Gemini 五组。可将 [`config/mihomo-verge.js`](config/mihomo-verge.js) **安装一次到全局扩展脚本**，或只装在单个订阅中，二选一。只对含四个重点组且有 `GEOSITE,category-ai-!cn,🤖 国外AI服务` 的配置应用。新订阅沿用同一模板即可，不用手排 YAML。已有脚本请先备份并合并；单订阅覆写在全局脚本后执行，可能覆盖结果。不要直接作为订阅导入。
2. 关闭该订阅的客户端 DNS 覆写，否则 GUI 可能覆盖脚本。脚本为手动组及上述三个 AI 组设置拒绝回落，保留原业务规则相对顺序、监听代理端口和 TUN 开关。为防冷启动时下载依赖尚无节点的手动组，未指定下载代理的 HTTPS 节点集合默认经 DIRECT 拉取（提供方可见直连出口）；指定过代理的保持不变。DNS 只监听 `127.0.0.1:1053`，请勿开启局域网共享，除非确有需要。
3. 海外 DoH 按域名规则选择对应组，Claude 核心域名及专属登录、CDN 主机使用 `🧠 Claude`。苹果、微软、OneDrive、PT 和学术的 DNS 通过各自组访问阿里和腾讯 DoH；实际 DIRECT 拨号单独走直连 DoH。`geosite:cn` 兜底才额外并发查询普通 DNS（`223.6.6.6`、`119.29.29.29` 的 UDP 53，明文可见），不是全局备用。节点、直连订阅提供器使用直连 DoH；局域网名字仍用系统解析。扩展会替换已有节点 DNS，依赖私有解析时先合并专用策略或 hosts。
4. 扩展启用 [HTTP、TLS 和 QUIC 域名嗅探](https://wiki.metacubex.one/config/sniff/)，在只有 IP 时尝试读取 Host 或 SNI。它不解密 HTTPS，不改写原目标地址，跳过常见内网地址。加密的握手信息可能无法识别。
5. 仅开系统代理不会接管所有 Windows 流量。如需接管支持范围内的系统 DNS，在 GUI 启用 TUN、严格路由以及 TCP/UDP 53 劫持，然后重新测试。应用自带 DoH、局域网 DNS 以及绕过代理的流量不应视为已覆盖。

6. Windows 上前置两条进程直连：`GuGuai.exe` 和 `guguaiwebhelper.exe`。只处理本机内核能识别的进程，不放行整段云服务器、公共端口或 VRChat。旁路由不能按 Windows 进程名分流。

Verge 2.6.0 的脚本处理可能重排映射键。扩展按业务顺序生成 `rule-set:verge-dns-00001` 等定长编号键，指向内联 classical 规则集，不额外下载。仅合并相邻且上游相同的条目。保留 `verge-dns-` 前缀给脚本使用。除业务分类外还依赖 `private`、`cn` 与 `connectivity-check`。用 `node scripts/test-verge.js` 模拟排序；复测时还要查实际连接，确认 ChatGPT、Claude、Gemini 的网页和各自 DoH 同组，而非国外 AI 聚合。

INI 自动更新不会更新本地 JS 的副本。仅更新 INI 不会安装 DNS 扩展。

## 自动更新

[Sync upstream Clash rules](https://github.com/Kerwin-2004/personal-clash-rules/actions/workflows/update-rules.yml) 在以下情况运行：

- 每天 UTC 03:17（北京时间 11:17）定时同步，实际执行时间可能受 GitHub 调度影响。
- `main` 分支的 `custom/`、生成脚本或工作流发生变更。
- 在 Actions 页面选择 **Run workflow** 手动运行。

工作流从 Aethersailor 下载最新 Full 模板，应用 `custom/` 设置，然后仅在内容变化时提交 `config/Custom_Clash.ini`。同步不会修改 `custom/` 文件；上游结构校验失败时停止生成，保留仓库中已有配置。

## 文件结构

| 路径 | 用途 |
| --- | --- |
| `config/Custom_Clash.ini` | Actions 生成的配置 |
| `config/mihomo-verge.js` | 可选的 Clash Verge Rev 订阅 DNS 扩展 |
| `config/openclash_custom_overwrite.sh` | 可选的 OpenClash 最终 DNS 覆写钩子 |
| `docs/openclash.md` | 旁路由 DNS 绕过、分流与订阅故障检查 |
| `scripts/update_rules.py` | 下载、转换和校验上游模板 |
| `custom/rules_prepend.txt` | 单列 AI 分组的 GeoSite 规则，插在国外 AI 聚合之前 |
| `custom/groups_extra.txt` | 新增 Claude、Gemini 策略组 |
| `custom/groups_override.txt` | 覆盖已有策略组的选项与默认出口 |
| `custom/rules_append.txt` | 在 FINAL 规则前插入规则 |
| `.github/workflows/update-rules.yml` | 自动同步工作流 |

## 自定义

在 `custom/groups_override.txt` 中添加完整的 `custom_proxy_group=` 行即可覆盖已有策略组。使用上游原名，例如 `📚 学术资源`；选择组的第一个选项为默认出口。

`custom/groups_extra.txt` 用于调整新增 AI 组的默认选项与顺序，生成器会检查手动组及三个独立 AI 组的拒绝回落设置。`custom/rules_prepend.txt` 用于单列的 AI 分类和专用主机。个人设置在每次同步时重新应用。已取消的分组（国家/地区组、`🏠 家宽节点`、`🤖 Copilot`，以及已并入 `🎥 流媒体` 的上游影音组）不可覆盖。

Meta 系、通讯及开发者服务归类等依赖匹配顺序的改写由 `scripts/update_rules.py` 完成。为兼容 `max_allowed_rulesets=64` 的后端，生成超过 64 条 `ruleset` 时脚本会停止并保留原配置。当前模板使用 64 条，新增前请先合并或移除旧条目。

本地生成：

```bash
python3 scripts/update_rules.py
```

使用本地 Full 模板校验：

```bash
python3 scripts/update_rules.py --source-file upstream-full.ini --check
```

## 使用条件

GeoSite 数据包需要包含 `meta` 等引用的分类。转换器需要保留 [Mihomo 的 OR 和 DOMAIN-REGEX 规则](https://wiki.metacubex.one/config/rules/) 以及 AND 组合规则，用于专用域名和国内例外。域名分流无法区分同一接口下的不同视频或地区版权。真实节点由订阅转换器展开。

## 来源与许可

本项目生成的配置衍生自 Aethersailor 的 Full 模板，保留上游署名，并遵循上游声明的 **CC BY-SA 4.0** 许可。GeoSite 分类来自 [v2fly/domain-list-community](https://github.com/v2fly/domain-list-community)。改动说明见 [NOTICE.md](NOTICE.md)。

