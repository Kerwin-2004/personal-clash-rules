// Run with node scripts/test-verge.js. No subscriptions or network required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync(`${__dirname}/../config/mihomo-verge.js`, 'utf8');
const main = vm.runInNewContext(script + '\nmain');
const copy = value => JSON.parse(JSON.stringify(value));
const groups = ['🚀 手动选择', '🤖 ChatGPT', '🧠 Claude', '✨ Gemini', '🤖 国外AI服务'];
const source = {
  'proxy-providers': {
    cold: { type: 'http', url: 'https://sub.example.org/list' },
    pinned: { type: 'http', url: 'https://other.example.org/list', proxy: 'fixed' },
  },
  'proxy-groups': [
    ...groups.map(name => ({ name, type: 'select', use: ['cold'], proxies: ['♻️ 自动选择'] })),
    { name: '♻️ 自动选择', type: 'url-test', use: ['cold'] },
  ],
  rules: [
    'GEOSITE,openai,🤖 ChatGPT',
    'OR,((GEOSITE,anthropic),(DOMAIN,anthropic.auth0.com)),🧠 Claude',
    'GEOSITE,google-deepmind,✨ Gemini',
    'GEOSITE,category-ai-!cn,🤖 国外AI服务',
    'MATCH,🚀 手动选择',
  ],
};
const config = copy(main(copy(source)));
assert.deepEqual(copy(main(copy(config))), config);
assert.deepEqual(copy(main({ rules: ['MATCH,DIRECT'] })), { rules: ['MATCH,DIRECT'] });
assert.equal(config['proxy-providers'].cold.proxy, 'DIRECT');
assert.equal(config['proxy-providers'].pinned.proxy, 'fixed');
assert.deepEqual(config.rules.slice(0, 2), ['PROCESS-NAME,GuGuai.exe,DIRECT', 'PROCESS-NAME,guguaiwebhelper.exe,DIRECT']);
assert.deepEqual(config.rules.slice(2), source.rules);
for (const group of config['proxy-groups'].slice(0, 4)) {
  assert.deepEqual(group.proxies, ['REJECT']);
  assert.deepEqual(group.use, ['cold']);
  assert.equal(group['empty-fallback'], 'REJECT');
  assert.equal(group['default-selected'], 'REJECT');
}
const policy = config.dns['nameserver-policy'];
const rules = Object.keys(policy).sort().flatMap(key => {
  const set = config['rule-providers'][key.slice('rule-set:'.length)];
  assert.equal(set.type, 'inline');
  return set.payload.map(rule => [rule, policy[key]]);
});
for (const [i, tag] of ['openai', 'anthropic', 'google-deepmind'].entries()) {
  const first = rules.find(([rule]) => rule === `GEOSITE,${tag}` || rule === 'GEOSITE,category-ai-!cn');
  assert.deepEqual(first[1], ['1.1.1.1', '8.8.8.8'].map(ip => `https://${ip}/dns-query#${groups[i + 1]}`));
}
assert.ok(rules.some(([rule, servers]) => rule === 'DOMAIN,anthropic.auth0.com' && servers.every(s => s.endsWith('#🧠 Claude'))));
assert.ok(rules.some(([rule, servers]) => rule === 'DOMAIN,sub.example.org' && servers.every(s => s.endsWith('#DIRECT'))));
