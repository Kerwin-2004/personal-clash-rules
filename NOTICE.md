本项目生成的 config/Custom_Clash.ini 衍生自 Aethersailor 的 Custom_OpenClash_Rules Full 模板。
上游项目：https://github.com/Aethersailor/Custom_OpenClash_Rules
原始模板：https://github.com/Aethersailor/Custom_OpenClash_Rules/blob/main/cfg/Custom_Clash_Full.ini
许可：CC BY-SA 4.0（https://creativecommons.org/licenses/by-sa/4.0/）
改变内容：保留上游规则主体；只把 ChatGPT、Claude、Gemini 单列为独立分组（引用已有 GeoSite 子分类，插在国外 AI 聚合之前），其余国外 AI 归入上游「🤖 国外AI服务」；国内 AI 按上游分类直连；Telegram 单列分组；奈飞、迪士尼、HBO、PrimeVideo、AppleTV+、Spotify 合并为「🎥 流媒体」分组（规则置于苹果服务之前）；Google 学术（GeoSite google-scholar）归入「🇬 谷歌服务」，其余学术域名保留在上游「📚 学术资源」；删除上游「🤖 Copilot」分组与规则，bing 由微软服务接管；取消国家/地区、低倍率与家宽策略组，直接列出真实节点。
后续分流修正：Custom_Proxy_Domain 与 Custom_Proxy_Classical_IP 通用代理补充规则移至专用服务 GeoSite 规则之后、GFW 兜底之前，避免覆盖专用策略组；直连补充保持原有优先级。
移除上游哔哩哔哩海外分组及专用规则，B 站沿用通用分流。Zoom 与 Talkatone 归即时通讯，GitHub、容器与开发者服务归国外域名。
新增「Ⓜ️ Meta」组，优先匹配 Meta 系域名及 Muse AI，Facebook IP 同步归入该组。
新增「🎮 VRChat」组，单独分流 VRChat 登录、API、长连接、Photon 调度和 UDP 目标端口 27001、27002。模型和地图等资源下载沿用游戏平台。
补充 AI、通讯、社交、海外电视和电商域名。合并新闻与国外媒体。国内游戏和平台下载优先直连，海外游戏与 Steam 默认跟随手动选择。自动选择过滤提示和临时节点。
前置已知大陆 IP、Tailscale 和 Steam 内容下载直连规则；OpenClash 覆写按业务域名分配 DoH 出口，并加密节点引导。
手动选择、ChatGPT、Claude 和 Gemini 组不按地区筛选节点，选择失效时默认拒绝；Verge 按业务域名分配 DoH。
