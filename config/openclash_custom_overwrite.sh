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

# This template exposes real nodes and the automatic group here. Never allow
# an empty DNS exit group to silently fall back to DIRECT.
manual['empty-fallback'] = 'REJECT'
automatic = groups.find { |group| group['name'] == '♻️ 自动选择' }
automatic['empty-fallback'] = 'REJECT' if automatic

dns = config['dns'] ||= {}
dns['enable'] = true
dns['respect-rules'] = true
dns['prefer-h3'] = false
dns['nameserver'] = [
  'https://1.1.1.1/dns-query#🚀 手动选择',
  'https://8.8.8.8/dns-query#🚀 手动选择'
]
# These resolvers handle CN business domains over HTTPS. Plain DNS below is
# reserved for bootstrapping DNS server names and proxy node hostnames.
cn = ['https://dns.alidns.com/dns-query#DIRECT', 'https://doh.pub/dns-query#DIRECT']
policy = { 'geosite:cn' => cn }
if (config['rule-providers'] || {}).key?('oc-cn-domain')
  policy['rule-set:oc-cn-domain'] = cn
end
dns['nameserver-policy'] = policy
dns['default-nameserver'] = ['223.5.5.5', '119.29.29.29']
if (dns['proxy-server-nameserver'] || []).empty?
  dns['proxy-server-nameserver'] = ['223.5.5.5', '119.29.29.29']
end
# Do not retain an old plaintext fallback that also receives foreign queries.
dns.delete('fallback')
dns.delete('fallback-filter')

# Preserve OpenClash's listener, Fake-IP exclusions, node bootstrap policies,
# IPv6 setting, local service rules, provider URLs and all node credentials.
File.write(path, YAML.dump(config))
RUBY
