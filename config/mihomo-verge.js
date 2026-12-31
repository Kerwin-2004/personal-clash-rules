// Clash Verge Rev subscription script for config/Custom_Clash.ini (Mihomo).
function main(config) {
  const groups = config['proxy-groups'] || [];
  // Allow one global installation without applying our policy to unrelated profiles.
  const selectors = ['🚀 手动选择', '🤖 ChatGPT', '🧠 Claude', '✨ Gemini'];
  if (!(config.rules || []).includes('GEOSITE,category-ai-!cn,🤖 国外AI服务') ||
      !selectors.every(name => groups.some(group => group.name === name))) return config;
  const manual = groups.find(group => group.name === '🚀 手动选择');
  const automatic = groups.find(group => group.name === '♻️ 自动选择');
  if (!manual || !automatic) throw new Error('缺少个人模板的手动或自动选择组');

  // Only the accelerator, not VRChat or every process on its relay ports.
  const direct = ['PROCESS-NAME,GuGuai.exe,DIRECT', 'PROCESS-NAME,guguaiwebhelper.exe,DIRECT'];
  config.rules = [...direct, ...(config.rules || []).filter(rule => !direct.includes(rule))];

  const nodes = new Set((config.proxies || []).filter(node => node.type !== 'direct').map(node => node.name));
  for (const name of automatic.proxies || []) {
    if (!nodes.has(name)) throw new Error('DNS 出口组含非节点选项：' + name);
  }
  automatic['empty-fallback'] = 'REJECT';

  // A missing selection uses the first option even if other providers still have nodes.
  for (const name of selectors) {
    const group = groups.find(item => item.name === name);
    if (!group || group.type !== 'select') throw new Error('缺少手动选择组：' + name);
    group.proxies = ['REJECT', ...(group.proxies || []).filter(item => nodes.has(item))];
    group['empty-fallback'] = 'REJECT';
    group['default-selected'] = 'REJECT';
  }

  // 引导解析只依赖 IP，避免先解析 DoH 主机或等待代理节点就绪。
  const bootstrap = ['https://223.6.6.6/dns-query', 'https://1.12.12.12/dns-query'];
  const directBootstrap = bootstrap.map(server => server + '#DIRECT');
  // Only the domestic catch-all races plaintext DNS against DoH, never proxy/bootstrap lookups.
  const domestic = ['udp://223.6.6.6:53#DIRECT', 'udp://119.29.29.29:53#DIRECT', ...directBootstrap];
  const overseas = ['https://1.1.1.1/dns-query', 'https://8.8.8.8/dns-query'];
  const foreign = name => overseas.map(server => server + '#' + name);
  const local = 'geosite:private';
  const policy = {
    [local]: 'system',
    '+.lan': 'system',
    '+.local': 'system',
    '+.home.arpa': 'system',
    '+.steamcontent.com': directBootstrap,
  };
  // A DIRECT node provider may need to refresh before any proxy is available.
  const providerHosts = [];
  for (const provider of Object.values(config['proxy-providers'] || {})) {
    if (provider.type !== 'http') continue;
    // On a cold start the manual selector may still be REJECT. Respect explicit routes.
    if (!provider.proxy && /^https:\/\//i.test(provider.url || '')) provider.proxy = 'DIRECT';
    if (provider.proxy !== 'DIRECT') continue;
    const host = /^https?:\/\/([^:/?#]+)(?::\d+)?(?:[/?#]|$)/i.exec(provider.url || '');
    if (host && !/^\d+(?:\.\d+){3}$/.test(host[1])) {
      const name = host[1].toLowerCase();
      providerHosts.push(name);
      policy[name] = directBootstrap;
    }
  }

  // Match OpenClash: only unconditional domain predicates can be mirrored in DNS.
  const localDns = new Set(['🍎 苹果服务', 'Ⓜ️ 微软服务', '💾 OneDrive', '⏬ PT站点', '📚 学术资源']);
  const names = new Set(groups.map(group => group.name));
  const prefixes = { DOMAIN: '', 'DOMAIN-SUFFIX': '+.', GEOSITE: 'geosite:' };
  for (const rule of config.rules || []) {
    const split = rule.lastIndexOf(',');
    const group = rule.slice(split + 1);
    const expr = rule.slice(0, split);
    const isDirect = group === 'DIRECT' || group === '🎯 全球直连';
    if (!isDirect && !names.has(group)) continue;
    if (!/^(DOMAIN|DOMAIN-SUFFIX|GEOSITE|OR),/.test(expr) || /\((AND|NOT),/.test(expr)) continue;
    const match = /(?:^|\()(DOMAIN|DOMAIN-SUFFIX|GEOSITE),([^,()]+)/g;
    let part;
    while ((part = match.exec(expr)) !== null) {
      const key = prefixes[part[1]] + part[2].toLowerCase();
      if (policy[key]) continue;
      if (key === 'geosite:cn' && isDirect) policy[key] = domestic;
      else if (isDirect) policy[key] = directBootstrap;
      else if (localDns.has(group)) policy[key] = bootstrap.map(server => server + '#' + group);
      else policy[key] = foreign(group);
    }
  }

  if (!policy['geosite:cn']) policy['geosite:cn'] = domestic;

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
    // Resolve actual DIRECT connections locally, even after switching a selector.
    'direct-nameserver': directBootstrap,
    'direct-nameserver-follow-policy': false,
    'nameserver-policy': orderedPolicy(config, policy),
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

// Verge can sort JSON object keys. Put the precedence in the keys themselves;
// merge only adjacent entries with the same resolvers, never across another group.
function orderedPolicy(config, policy) {
  const sets = config['rule-providers'] || {};
  config['rule-providers'] = sets;
  const result = {};
  const generated = {};
  let previous, payload;
  let index = 0;
  for (const [key, servers] of Object.entries(policy)) {
    const signature = JSON.stringify(servers);
    if (signature !== previous) {
      const name = 'verge-dns-' + String(++index).padStart(5, '0');
      payload = [];
      generated[name] = { type: 'inline', behavior: 'classical', payload };
      result['rule-set:' + name] = servers;
      previous = signature;
    }
    if (key.startsWith('geosite:')) payload.push('GEOSITE,' + key.slice(8));
    else if (key.startsWith('+.')) payload.push('DOMAIN-SUFFIX,' + key.slice(2));
    else payload.push('DOMAIN,' + key);
  }
  for (const [name, set] of Object.entries(generated)) {
    const old = sets[name];
    if (old && (old.type !== set.type || old.behavior !== set.behavior ||
        JSON.stringify(old.payload) !== JSON.stringify(set.payload))) {
      throw new Error('DNS 规则集名称冲突：' + name);
    }
    if (!old) sets[name] = set;
  }
  return result;
}
