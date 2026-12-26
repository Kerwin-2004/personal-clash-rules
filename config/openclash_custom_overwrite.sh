#!/bin/sh
# OpenClash final overwrite hook. Install/merge into the hook of the same name
# under /etc/openclash/custom/. OpenClash supplies the generated YAML as $1.
set -eu

ruby -r yaml - "$1" <<'RUBY'
path = ARGV.fetch(0)
config = YAML.load_file(path, aliases: true)
groups = config.fetch('proxy-groups')
manual = groups.find { |group| group['name'] == '🚀 手动选择' }
raise 'Missing personal template manual group' unless manual

automatic = groups.find { |group| group['name'] == '♻️ 自动选择' }
automatic['empty-fallback'] = 'REJECT' if automatic

# Put REJECT first for missing selections; preserve dynamic provider references.
nodes = Array(config['proxies']).reject { |node| node['type'] == 'direct' }.map { |node| node['name'] }
[manual['name'], '🤖 ChatGPT', '🧠 Claude', '✨ Gemini'].each do |name|
  group = groups.find { |item| item['name'] == name }
  raise "Missing selector: #{name}" unless group && group['type'] == 'select'
  group['proxies'] = ['REJECT'] + (Array(group['proxies']) & nodes)
  group['empty-fallback'] = 'REJECT'
  group['default-selected'] = 'REJECT'
end

dns = config['dns'] ||= {}
dns['enable'] = true
dns['respect-rules'] = true
dns['prefer-h3'] = false
# Use literal IPs for bootstrap so neither a proxy nor a plaintext lookup is needed.
bootstrap = %w[https://223.6.6.6/dns-query https://1.12.12.12/dns-query]
cn = bootstrap.map { |url| "#{url}#DIRECT" }
foreign = lambda do |name|
  ["https://1.1.1.1/dns-query##{name}", "https://8.8.8.8/dns-query##{name}"]
end
dns['default-nameserver'] = bootstrap
dns['proxy-server-nameserver'] = cn.dup
dns['nameserver'] = foreign.call(manual['name'])
%w[fallback fallback-filter direct-nameserver direct-nameserver-follow-policy
   proxy-server-nameserver-policy].each { |key| dns.delete(key) }

# Keep OpenClash's mode, address pool and local exclusions in sync with its firewall.
real = ['geosite:cn', 'geosite:private', '+.tailscale.com', '+.tailscale.io',
        '+.ts.net', '+.steamcontent.com', '+.steamserver.net', '+.cm.steampowered.com']
policy = { 'geosite:cn' => cn.dup }
if (config['rule-providers'] || {}).key?('oc-cn-domain')
  policy['rule-set:oc-cn-domain'] = cn.dup
end
# Prefer a nearby download cache. Don't send the Steam store to a CDN resolver.
policy['+.steamcontent.com'] = cn.dup
# Direct provider refresh must work even when no proxy has been loaded yet.
(config['proxy-providers'] || {}).each_value do |provider|
  next unless provider['type'] == 'http' && [nil, '', 'DIRECT'].include?(provider['proxy'])
  host = provider['url'].to_s[%r{\Ahttps?://([^:/?#@]+)(?=[:/?#]|\z)}i, 1]
  next unless host && host.match?(/[a-z]/i)
  policy[host.downcase] = cn.dup
  real << host.downcase
end
if dns['enhanced-mode'] == 'fake-ip' && dns.fetch('fake-ip-filter-mode', 'blacklist') == 'blacklist'
  dns['fake-ip-filter'] = Array(dns['fake-ip-filter']) | real
end

# Mirror only unconditional domain predicates. IPs, ports, AND/NOT and regex
# cannot be inferred from a DNS query. Do not expand an AND into a union.
# Direct-selected groups cannot reach public overseas DoH on some networks.
manual_dns = ['🍎 苹果服务', 'Ⓜ️ 微软服务', '💾 OneDrive', '⏬ PT站点', '📚 学术资源']
names = groups.map { |g| g['name'] }
config.fetch('rules').each do |rule|
  expr, _, group = rule.rpartition(',')
  next unless names.include?(group) && group != '🎯 全球直连'
  next unless expr.start_with?('DOMAIN,', 'DOMAIN-SUFFIX,', 'GEOSITE,', 'OR,')
  next if expr.match?(/\((AND|NOT),/)
  exit_group = manual_dns.include?(group) ? manual['name'] : group
  expr.scan(/(?:\A|\()(DOMAIN|DOMAIN-SUFFIX|GEOSITE),([^,()]+)/) do |kind, value|
    key = { 'DOMAIN' => '', 'DOMAIN-SUFFIX' => '+.', 'GEOSITE' => 'geosite:' }.fetch(kind) + value.downcase
    policy[key] ||= foreign.call(exit_group)
  end
end
dns['nameserver-policy'] = policy
File.write(path, YAML.dump(config))
RUBY
