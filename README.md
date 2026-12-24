# Personal Clash Rules

基于 [Aethersailor Custom OpenClash Rules](https://github.com/Aethersailor/Custom_OpenClash_Rules) 的 [Full 模板](https://github.com/Aethersailor/Custom_OpenClash_Rules/blob/main/cfg/Custom_Clash_Full.ini)，提供 AI 独立分流、影音合并、真实节点选择和每日上游同步。

本项目保存 SubConverter INI 规则模板。使用时需要自行提供订阅，仓库不保存私人订阅、节点凭据或访问令牌。

## 功能

- **AI 独立分流**　ChatGPT、Claude、Gemini 各自单列。Muse 和 Meta AI 走 `Ⓜ️ Meta`。Copilot、Perplexity、Grok、Cursor、Windsurf、Poe 等走 `🤖 国外AI服务`。
- **AI 分组顺序**：`🤖 ChatGPT` → `🧠 Claude` → `✨ Gemini` → `🤖 国外AI服务`；新增个人 AI 组按 `custom/groups_extra.txt` 中的顺序紧随 ChatGPT。
- **默认出口**：`🌍 国外域名` 和 `🐟 漏网之鱼` 默认选择 `🚀 手动选择`，`🔀 非标端口` 默认选择 `🐟 漏网之鱼`。这些设置由 `custom/groups_override.txt` 持续覆盖；客户端已记住的历史选择需要在客户端手动切换。
- **Steam 商店代理**：`🎮 Steam` 默认选择 `🚀 手动选择`，避免商店直连不可用；靠前的国内游戏、Steam CDN 和游戏下载直连规则保持生效。已有客户端需检查已记住的组选择。
- **国内 AI 直连**：使用 `GEOSITE,category-ai-cn`，不显示国内 AI 策略组。
- **即时通讯**　Zoom、Talkatone、Line 共用 `💬 即时通讯`。Telegram 和 Discord 保持独立。Talkatone 在国外 AI 之后匹配，避免把两类都收录的 `cohere.com` 分到通讯组。
- **Meta 系**　`Ⓜ️ Meta` 默认跟随 `🚀 手动选择`。如需让 Muse、登录接口和其他 Meta 服务共用固定出口，请在组内直接选择一个节点。[`GEOSITE,meta`](https://github.com/v2fly/domain-list-community/blob/master/data/meta) 覆盖 Facebook、Instagram、Threads、WhatsApp、Messenger、Oculus 和 Meta AI。域名规则优先于上游直连补充、即时通讯、社交媒体和国外 AI。Facebook IP 也归此组，X 仍走 `🌐 社交媒体`。
- **Meta 域名补充**　对照 [MetaCubeX](https://github.com/MetaCubeX/meta-rules-dat/blob/meta/geo/geosite/classical/meta.yaml)、[NodeSeek 社区清单](https://www.nodeseek.com/post-1152168-1) 和 [VPSDance](https://github.com/VPSDance/ai-proxy-rules/blob/main/rules/clash/meta-ai.yaml)，显式匹配 `muse.ai`、`museai.com`、`ecto1.ai`、`ecto1usercontent.com`、`llamameta.net` 及其子域名，并精确匹配 `node.hatch.one`。主分类随客户端 GeoSite 数据更新，补充项由生成脚本维护。
- **容器和开发者服务**　`🚀 GitHub` 优先匹配，包括 `ghcr.io`。其余 `category-container` 和 [`category-dev`](https://github.com/v2fly/domain-list-community/blob/master/data/category-dev) 走 `🌍 国外域名`，包括 Docker Hub、Quay、GitLab 和 PyPI。`category-dev` 已包含 `docker`。
- **哔哩哔哩港澳台**　`📺 哔哩哔哩港澳台` 默认选择 `🎯 全球直连`。观看时在组内选择对应地区的实际节点。规则覆盖 [`bilibili@!cn`](https://github.com/v2fly/domain-list-community/blob/master/data/bilibili) 以及网页和 App 共用的播放接口，优先于上游对 `akamaized.net` 的直连规则。所选节点也会影响使用相同接口的普通请求和部分国际站域名。首页、直播页和常规视频 CDN 沿用原分流。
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

[`config/openclash_custom_overwrite.sh`](config/openclash_custom_overwrite.sh) 是 OpenClash 的最终配置覆写钩子，适用于本仓库模板。使用方法与检查步骤见 [OpenClash DNS 与分流检查](docs/openclash.md)。它让海外默认 DNS 经 `🚀 手动选择` 使用 DoH，国内域名使用直连 DoH，并移除旧的 DNS fallback；保留 OpenClash 生成的监听端口、Fake-IP 排除项、节点解析策略与 IPv6 设置。

INI 只控制分流规则，不能控制路由器 DNS、客户端 DNS 或同网段主路由。更新订阅后还需安装/合并这个钩子并检查客户端网络设置。已有同名钩子应先备份并合并；最终覆写的 DNS 策略优先于插件页面显示的 DNS 开关。私有域名的自定义 nameserver-policy 如有需要也须合并。

## Clash Verge Rev：可选 Mihomo DNS 扩展

1. 用上面的 INI 转换订阅，确认存在 `🚀 手动选择` 与 `♻️ 自动选择` 两组。把 [`config/mihomo-verge.js`](config/mihomo-verge.js) 粘贴到**该订阅**的扩展脚本，不要直接导入为订阅，也不要与另一套完整覆写脚本叠加。
2. 关闭该订阅的客户端 DNS 覆写，否则 GUI 可能覆盖脚本。脚本不修改订阅节点、规则顺序、监听代理端口或 TUN 开关。DNS 只监听 `127.0.0.1:1053`，请勿开启局域网共享，除非确有需要。
3. 海外默认 DNS 通过 `🚀 手动选择` 使用 DoH，两个节点组为空时回退到 `REJECT`。国内 GeoSite 白名单并行使用阿里与 Cloudflare 直连 DoH；局域网名字仍用系统解析。节点和直连节点提供器另有引导解析，避免启动时循环依赖。依赖私有解析的节点提供器需要保留相应的节点 DNS 或 hosts。
4. 仅开系统代理不会接管所有 Windows 流量。如需接管支持范围内的系统 DNS，在 GUI 启用 TUN、严格路由以及 TCP/UDP 53 劫持，然后重新测试。应用自带 DoH、局域网 DNS 以及绕过代理的流量不应视为已覆盖。

已用 Clash Verge Rev 2.5.10 / Mihomo 1.19.33 验证。DNS 扩展和 INI 分开维护，定时同步不会覆盖扩展。扩展依赖 Mihomo 的 `private`、`cn`、`apple-cn`、`microsoft@cn` 与 `connectivity-check` GeoSite 分类。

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

`custom/groups_extra.txt` 用于调整新增 AI 组的默认选项与顺序。`custom/rules_prepend.txt` 只放需要单列的 AI GeoSite 分类。个人设置在每次同步时重新应用。已取消的分组（国家/地区组、`🏠 家宽节点`、`🤖 Copilot`，以及已并入 `🎥 流媒体` 的上游影音组）不可覆盖。

哔哩哔哩港澳台、Meta 系、通讯及开发者服务归类等依赖匹配顺序的改写由 `scripts/update_rules.py` 完成。为兼容 `max_allowed_rulesets=64` 的后端，生成超过 64 条 `ruleset` 时脚本会停止并保留原配置。当前模板已用满 64 条。

本地生成：

```bash
python3 scripts/update_rules.py
```

使用本地 Full 模板校验：

```bash
python3 scripts/update_rules.py --source-file upstream-full.ini --check
```

## 使用条件

GeoSite 数据包需要包含 `meta` 等引用的分类。转换器需要保留 [Mihomo 的 OR 和 DOMAIN-REGEX 规则](https://wiki.metacubex.one/config/rules/)，分别用于 Meta 和 B 站接口。域名分流无法区分同一接口下的不同视频或地区版权。真实节点由订阅转换器展开。

## 来源与许可

本项目生成的配置衍生自 Aethersailor 的 Full 模板，保留上游署名，并遵循上游声明的 **CC BY-SA 4.0** 许可。GeoSite 分类来自 [v2fly/domain-list-community](https://github.com/v2fly/domain-list-community)。改动说明见 [NOTICE.md](NOTICE.md)。

