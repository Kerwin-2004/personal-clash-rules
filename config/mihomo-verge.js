// Clash Verge Rev subscription script for config/Custom_Clash.ini (Mihomo).
function main(config) {
  const groups = config['proxy-groups'] || [];
  const manual = groups.find(group => group.name === '🚀 手动选择');
  const automatic = groups.find(group => group.name === '♻️ 自动选择');
  if (!manual || !automatic) throw new Error('缺少个人模板的手动或自动选择组');

  const nodes = new Set((config.proxies || []).filter(node => node.type !== 'direct').map(node => node.name));
  for (const name of automatic.proxies || []) {
    if (!nodes.has(name)) throw new Error('DNS 出口组含非节点选项：' + name);
  }
  automatic['empty-fallback'] = 'REJECT';

  // A missing selection uses the first option even if other providers still have nodes.
  for (const name of [manual.name, '🤖 ChatGPT', '🧠 Claude', '✨ Gemini']) {
    const group = groups.find(item => item.name === name);
    if (!group || group.type !== 'select') throw new Error('缺少手动选择组：' + name);
    group.proxies = ['REJECT', ...(group.proxies || []).filter(item => nodes.has(item))];
    group['empty-fallback'] = 'REJECT';
    group['default-selected'] = 'REJECT';
  }

  // 引导解析只依赖 IP，避免先解析 DoH 主机或等待代理节点就绪。
  const bootstrap = ['https://223.6.6.6/dns-query', 'https://1.12.12.12/dns-query'];
  const directBootstrap = bootstrap.map(server => server + '#DIRECT');
  const overseas = ['https://1.1.1.1/dns-query', 'https://8.8.8.8/dns-query'];
  const foreign = name => overseas.map(server => server + '#' + name);
  const local = 'geosite:private';
  const policy = {
    [local]: 'system',
    '+.lan': 'system',
    '+.local': 'system',
    '+.home.arpa': 'system',
    'geosite:cn': directBootstrap,
    '+.steamcontent.com': directBootstrap,
  };
  // A DIRECT node provider may need to refresh before any proxy is available.
  const providerHosts = [];
  for (const provider of Object.values(config['proxy-providers'] || {})) {
    if (provider.type !== 'http' || (provider.proxy && provider.proxy !== 'DIRECT')) continue;
    const host = /^https?:\/\/([^:/?#]+)(?::\d+)?(?:[/?#]|$)/i.exec(provider.url || '');
    if (host && !/^\d+(?:\.\d+){3}$/.test(host[1])) {
      const name = host[1].toLowerCase();
      providerHosts.push(name);
      policy[name] = directBootstrap;
    }
  }

  // Match OpenClash: only unconditional domain predicates can be mirrored in DNS.
  const manualDns = new Set(['🍎 苹果服务', 'Ⓜ️ 微软服务', '💾 OneDrive', '⏬ PT站点', '📚 学术资源']);
  const names = new Set(groups.map(group => group.name));
  const prefixes = { DOMAIN: '', 'DOMAIN-SUFFIX': '+.', GEOSITE: 'geosite:' };
  for (const rule of config.rules || []) {
    const split = rule.lastIndexOf(',');
    const group = rule.slice(split + 1);
    const expr = rule.slice(0, split);
    if (!names.has(group) || group === '🎯 全球直连') continue;
    if (!/^(DOMAIN|DOMAIN-SUFFIX|GEOSITE|OR),/.test(expr) || /\((AND|NOT),/.test(expr)) continue;
    const match = /(?:^|\()(DOMAIN|DOMAIN-SUFFIX|GEOSITE),([^,()]+)/g;
    let part;
    while ((part = match.exec(expr)) !== null) {
      const key = prefixes[part[1]] + part[2].toLowerCase();
      if (!policy[key]) policy[key] = foreign(manualDns.has(group) ? manual.name : group);
    }
  }

  config.dns = {
    enable: true,
    listen: '127.0.0.1:1053',
    ipv6: config.ipv6 === true,
    'prefer-h3': false,
    'use-hosts': true,
    'use-system-hosts': true,
    'respect-rules': true,
    'enhanced-mode': 'fake-ip',
    'fake-ip-range': '198.18.0.1/16',
    'fake-ip-filter-mode': 'blacklist',
    'fake-ip-filter': [local, 'geosite:cn', 'geosite:connectivity-check',
      '+.lan', '+.local', '+.home.arpa', '+.push.apple.com',
      '+.tailscale.com', '+.tailscale.io', '+.ts.net', '+.steamcontent.com', '+.steamserver.net', '+.cm.steampowered.com',
      '+.msftconnecttest.com', '+.msftncsi.com', 'localhost.ptlogin2.qq.com', ...providerHosts],
    'default-nameserver': bootstrap,
    'proxy-server-nameserver': directBootstrap,
    'nameserver-policy': policy,
    nameserver: foreign(manual.name),
  };

  config['tcp-concurrent'] = true;
  config['find-process-mode'] = 'strict';
  config['geodata-mode'] = true;
  config.profile = { ...config.profile, 'store-selected': true, 'store-fake-ip': true };
  config.sniffer = {
    enable: true,
    'force-dns-mapping': false,
    'parse-pure-ip': true,
    'override-destination': false,
    sniff: { HTTP: { ports: [80, '8080-8880'] }, TLS: { ports: [443, 8443] }, QUIC: { ports: [443, 8443] } },
    'skip-domain': ['Mijia Cloud', '+.lan', '+.local', '+.home.arpa', '+.push.apple.com'],
    'skip-dst-address': ['127.0.0.0/8', '10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16',
      '169.254.0.0/16', '224.0.0.0/4', '255.255.255.255/32', '::1/128', 'fc00::/7', 'fe80::/10', 'ff00::/8'],
  };
  return config;
}
