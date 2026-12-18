// Builds the healthy three-site TS Lab from the generated guide data.
import { Network } from './network.js';
import { Config } from './config.js';
import { applyLines } from './commands.js';
import { COMMON, CONFIGS, LINKS } from './tslab-data.js';

const MODEL = n => (/EDGE$/.test(n) ? 'ISR4331' : /ACC\d|GUEST-SW/.test(n) ? '2960-24TT' : '3560-24PS');
export const IOS_DEVICES = Object.keys(CONFIGS);
const FA = 'FastEthernet0/', NIC = 'FastEthernet0';
const two = n => String(n).padStart(2, '0');

// Wired PCs: [switch, first port, name, first number, how many, VLAN, group label]
export const PC_BLOCKS = [
  ['HQ-ACC1', 1, 'HQ-SALES', 1, 12, 10, 'Sales'], ['HQ-ACC1', 13, 'HQ-ENG', 1, 11, 20, 'Engineering'],
  ['HQ-ACC2', 1, 'HQ-SALES', 13, 11, 10, 'Sales'], ['HQ-ACC2', 12, 'HQ-ENG', 12, 11, 20, 'Engineering'],
  ['HQ-ACC3', 1, 'HQ-FIN', 1, 12, 30, 'Finance'], ['HQ-ACC3', 13, 'HQ-HR', 1, 11, 40, 'HR'],
  ['HQ-ACC4', 1, 'HQ-FIN', 13, 11, 30, 'Finance'], ['HQ-ACC4', 12, 'HQ-HR', 12, 11, 40, 'HR'],
  ['BR-ACC1', 1, 'BR-SALES', 1, 9, 10, 'Sales'], ['BR-ACC1', 10, 'BR-OPS', 1, 9, 20, 'Operations'],
  ['BR-ACC2', 1, 'BR-SALES', 10, 9, 10, 'Sales'], ['BR-ACC2', 10, 'BR-OPS', 10, 9, 20, 'Operations'],
  ['BR-ACC3', 1, 'BR-SALES', 19, 9, 10, 'Sales'], ['BR-ACC3', 10, 'BR-OPS', 19, 9, 20, 'Operations'],
  ['BR-GUEST-SW', 1, 'BR-GUEST', 1, 4, 70, 'Guests'], ['BR-GUEST-SW', 5, 'BR-KIOSK', 1, 2, 80, 'Kiosks'],
  ['DC-LEAF1', 1, 'DC-DEV', 1, 17, 110, 'Developers'], ['DC-LEAF2', 1, 'DC-IT', 1, 17, 120, 'IT'], ['DC-LEAF3', 1, 'DC-SUP', 1, 16, 130, 'Support'],
];

// The one difference from the published guide, which has a single cable to HQ-WLC: a second cable,
// bundled with the first. The controller uses LAG, so the switch side is "mode on".
export const LAG_LINK = ['HQ-DIST1', 'FastEthernet0/11', 'HQ-WLC', 'GigabitEthernet2'];
const LAG_CONFIG = { 'HQ-DIST1': `interface range FastEthernet0/10 - 11
description HQ-WLC LAG member
switchport access vlan 50
switchport mode access
spanning-tree portfast
channel-group 2 mode on
no shutdown
interface Port-channel2
description EtherChannel (mode on) to HQ-WLC LAG` };

const DNS = '10.30.200.11', M24 = '255.255.255.0';
const pool = v => ({ name: `DC-VLAN${v}`, net: `10.30.${v}.0`, mask: M24, gw: `10.30.${v}.1`, dns: DNS, domain: '', start: `10.30.${v}.21`, max: 200 });
const rec = (name, ip) => ({ name, ip });
const svc = o => ({ tftp: { on: false }, ntp: { on: false }, syslog: { on: false }, dhcp: { on: false, pools: [] }, dns: { on: false, records: [] }, http: { on: false, title: '', text: '' }, ...o });
const SERVERS = [
  ['DC-DHCP', 1, '10.30.200.10', svc({ dhcp: { on: true, pools: [pool(110), pool(120), pool(130)] } })],
  ['DC-DNS', 2, '10.30.200.11', svc({ dns: { on: true, records: [
    rec('intranet.corp.local', '10.30.200.12'), rec('ftp.corp.local', '10.30.200.12'), rec('ntp.corp.local', '10.30.200.13'), rec('syslog.corp.local', '10.30.200.13'), rec('tftp.corp.local', '10.30.200.13'),
    rec('dns.corp.local', '10.30.200.11'), rec('dhcp.corp.local', '10.30.200.10'), rec('hq-wlc.corp.local', '10.10.50.5'), rec('www.corp-public.lab', '203.0.113.9'), rec('www.internet.lab', '198.51.100.10')] } })],
  ['DC-WEB', 3, '10.30.200.12', svc({ http: { on: true, title: 'CORP INTRANET', text: 'Served by DC-WEB (10.30.200.12)' } })],
  ['DC-MGMT-SRV', 4, '10.30.200.13', svc({ ntp: { on: true }, syslog: { on: true }, tftp: { on: true } })],
  ['DC-PUBWEB', 5, '10.30.200.20', svc({ http: { on: true, title: 'CORP PUBLIC WEBSITE', text: 'www.corp-public.lab served by DC-PUBWEB' } })],
];

// Provider side, from Appendix C. Its consoles are closed to visitors.
const ISP = `hostname ISP-RTR
interface GigabitEthernet0/0/0
description Customer link (HQ-EDGE)
ip address 203.0.113.1 255.255.255.252
ipv6 address 2001:DB8:CAFE:1::1/64
no shutdown
interface GigabitEthernet0/0/1
description Internet LAN
ip address 198.51.100.1 255.255.255.0
ipv6 address 2001:DB8:CAFE:100::1/64
no shutdown
ip route 203.0.113.8 255.255.255.248 203.0.113.2
ipv6 unicast-routing
ipv6 route 2001:DB8:20::/48 2001:DB8:CAFE:1::2`;

const RACKS = [
  ['hq', 'HQ', 24, ['HQ-EDGE', null, 'HQ-CORE1', 'HQ-CORE2', null, 'HQ-DIST1', 'HQ-DIST2', null, 'HQ-WLC', null, 'HQ-ACC1', 'HQ-ACC2', 'HQ-ACC3', 'HQ-ACC4']],
  ['br', 'Branch', 18, ['BR-EDGE', null, 'BR-CORE', null, 'BR-DIST1', 'BR-DIST2', null, 'BR-ACC1', 'BR-ACC2', 'BR-ACC3', null, 'BR-GUEST-SW']],
  ['dc', 'Data Center', 24, ['DC-EDGE', null, 'DC-SPINE1', 'DC-SPINE2', null, 'DC-LEAF1', 'DC-LEAF2', 'DC-LEAF3', 'DC-LEAF4', null, 'DC-DHCP', null, 'DC-DNS', null, 'DC-WEB', null, 'DC-MGMT-SRV', null, 'DC-PUBWEB', null]],
  ['wan', 'WAN and Internet', 12, ['WAN-METRO-SW', null, 'ISP-RTR', 'INET-SW', null, 'INET-WEB', null]],
];

let base = null; // finished healthy lab, kept as text so a fresh copy is quick
export function buildTsLab() {
  if (!base) base = JSON.stringify(assemble().toJSON());
  return Network.fromJSON(JSON.parse(base));
}
export const buildErrors = [];
// Work saved before IPv6 and the management services existed keeps its changes and gains what was missing.
export function upgradeLab(net) {
  const now = buildTsLab();
  for (const id of ['ISP-RTR', 'INET-SW', 'WAN-METRO-SW']) { const d = net.get(id); if (d?.cfg) { d.cfg = now.get(id).cfg; d.startup = d.cfg.clone(); } }
  const srv = net.get('DC-MGMT-SRV')?.host, web = net.get('INET-WEB')?.host;
  if (srv) for (const k of ['ntp', 'syslog', 'tftp']) srv.services[k] = { on: true };
  if (web) { const { v6, ip6, gw6 } = now.get('INET-WEB').host; Object.assign(web, { v6, ip6, gw6 }); }
  net.touch();
}

function assemble() {
  const net = new Network();
  const ios = (name, model, text, o = {}) => {
    const dev = { model, cfg: Config.factory(model) };
    for (const b of applyLines(dev, text.split('\n'), { offline: true })) buildErrors.push({ name, ...b });
    net.addDevice(model, name, { id: name, cfg: dev.cfg, ...o });
  };
  for (const n of IOS_DEVICES) {
    const common = (MODEL(n) === 'ISR4331' ? COMMON.router : COMMON.switch).replace('<device label>', n);
    ios(n, MODEL(n), `${common}\n${CONFIGS[n]}\n${LAG_CONFIG[n] || ''}\n${COMMON.mgmt}`);
  }
  ios('ISP-RTR', 'ISR4331', ISP, { provider: true });
  ios('INET-SW', '2960-24TT', 'hostname INET-SW', { provider: true });
  ios('WAN-METRO-SW', '2960-24TT', 'hostname WAN-METRO-SW', { provider: true });
  net.addDevice('WLC-3504', 'HQ-WLC', { id: 'HQ-WLC', host: { ip: '10.10.50.5', mask: M24, gw: '10.10.50.1', ssid: 'HQ-CORP', psk: 'CorpWiFi2026', lag: true } });
  for (const n of ['HQ-LAP1', 'HQ-LAP2']) net.addDevice('LAP', n, { id: n, host: { adapter: true }, group: 'HQ|Wi-Fi' });
  for (const [a, b, c, d] of [...LINKS, LAG_LINK]) {
    const r = net.connect(a, b, c, d);
    if (typeof r === 'string') buildErrors.push({ name: a, line: b, why: r });
  }
  const host = (model, name, sw, port, o) => {
    net.addDevice(model, name, { id: name, ...o });
    if (sw) net.connect(name, NIC, sw, port);
  };
  for (const [sw, p0, name, n0, count, , label] of PC_BLOCKS) {
    for (let i = 0; i < count; i++) host('PC', `${name}-${two(n0 + i)}`, sw, FA + (p0 + i), { group: `${sw}|${label}` });
  }
  host('PC', 'HQ-NOC-PC', 'HQ-ACC4', FA + 23, { host: { dhcp: false, ip: '10.10.99.200', mask: M24, gw: '10.10.99.1', dns: DNS }, group: 'HQ-ACC4|NOC' });
  for (let i = 1; i <= 4; i++) net.addDevice('Laptop', `HQ-WIFI-0${i}`, { id: `HQ-WIFI-0${i}`, group: 'HQ|Wi-Fi', host: { ssid: 'HQ-CORP', psk: 'CorpWiFi2026' } });
  for (const [n, p, ip, services] of SERVERS) host('Server', n, 'DC-LEAF4', FA + p, { host: { ip, mask: M24, gw: '10.30.200.1', dns: DNS, services } });
  host('Server', 'INET-WEB', 'INET-SW', FA + 1, { provider: true, host: { ip: '198.51.100.10', mask: M24, gw: '198.51.100.1', dns: '198.51.100.10', v6: 'static', ip6: '2001:DB8:CAFE:100::10/64', gw6: '2001:DB8:CAFE:100::1', services: svc({
    dns: { on: true, records: [rec('www.internet.lab', '198.51.100.10'), rec('www.corp-public.lab', '203.0.113.9')] }, http: { on: true, title: 'www.internet.lab', text: 'A public website on the Internet' } }) } });
  host('PC', 'HOME-USER', 'INET-SW', FA + 2, { provider: true, group: 'WAN|Home user', host: { dhcp: false, ip: '198.51.100.50', mask: M24, gw: '198.51.100.1', dns: '198.51.100.10' } });
  net.racks = RACKS.map(([id, name, u, list]) => ({ id, name, u, slots: list.map((d, i) => ({ id: d, u: i + 1 })).filter(s => s.id) }));
  net.settle();
  for (const d of net.devices.values()) if (d.cfg) { net.save(d); d.rt.log = []; } else d.rt.msgs = [];
  return net;
}
