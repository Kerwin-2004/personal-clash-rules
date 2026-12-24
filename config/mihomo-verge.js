// Clash Verge Rev subscription script for config/Custom_Clash.ini (Mihomo).
function main(config) {
  const groups = config['proxy-groups'] || [];
  const manual = groups.find(group => group.name === '🚀 手动选择');
  const automatic = groups.find(group => group.name === '♻️ 自动选择');
  if (!manual || !automatic) throw new Error('缺少个人模板的手动或自动选择组');

  // The template uses these two groups for real nodes, not DIRECT/COMPATIBLE.
  const nodes = new Set((config.proxies || []).filter(node => node.type !== 'direct').map(node => node.name));
  for (const group of [manual, automatic]) {
    for (const name of group.proxies || []) {
      if (!nodes.has(name) && !(group === manual && name === automatic.name)) {
        throw new Error('DNS 出口组含非节点选项：' + name);
      }
    }
    group['empty-fallback'] = 'REJECT';
  }

  // 引导解析只依赖 IP，避免先解析 DoH 主机或等待代理节点就绪。
  const bootstrap = ['https://223.5.5.5/dns-query', 'https://223.6.6.6/dns-query'];
  const directBootstrap = bootstrap.map(server => server + '#DIRECT');
  const overseas = ['https://1.1.1.1/dns-query', 'https://8.8.8.8/dns-query'];
  const original = config.dns || {};
  const local = 'geosite:private';
  const policy = {
    [local]: 'system',
    '+.lan': 'system',
    '+.local': 'system',
    '+.home.arpa': 'system',
    'geosite:cn,apple-cn,microsoft@cn': ['https://dns.alidns.com/dns-query#DIRECT', 'https://doh.pub/dns-query#DIRECT'],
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
      '+.msftconnecttest.com', '+.msftncsi.com', 'localhost.ptlogin2.qq.com', ...providerHosts],
    'default-nameserver': bootstrap,
    'proxy-server-nameserver': (original['proxy-server-nameserver'] || []).length
      ? original['proxy-server-nameserver'] : directBootstrap,
    'nameserver-policy': policy,
    nameserver: overseas.map(server => server + '#' + manual.name),
  };
  if (original['proxy-server-nameserver-policy']) {
    config.dns['proxy-server-nameserver-policy'] = original['proxy-server-nameserver-policy'];
  }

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
