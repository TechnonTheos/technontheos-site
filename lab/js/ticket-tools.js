// Small helpers shared by the ticket files.
import { reach, leaseProblem, pcList } from './checks.js';

export const D = (net, id) => net.S.d.get(id);
export const FA = n => 'FastEthernet0/' + n;
export const GI = n => 'GigabitEthernet0/' + n;
export const DNS = '10.30.200.11', WEB = '198.51.100.10';
export const pcs = (prefix, a, b) => pcList().filter(p => p.id.startsWith(prefix + '-') && +p.id.slice(-2) >= a && +p.id.slice(-2) <= b);
export const row = (label, why) => ({ label, pass: !why, why: why || '' });
export const first = l => l.find(Boolean) || null;
export const go = (net, ids, ip, what) => first([].concat(ids).map(id => (reach(net, id, ip).ok ? null : `${id} can't reach ${what || ip}`)));
export const leases = (net, l) => {
  const bad = l.map(p => leaseProblem(net, p)).filter(Boolean);
  return bad.length ? `${bad[0]}${bad.length > 1 ? `, and ${bad.length - 1} more like it` : ''}` : null;
};
// The switch port a PC is plugged into.
export function portOf(net, id) {
  const P = [...D(net, id).ports.values()][0], X = P?.far && D(net, P.far.id);
  return { P, X, f: X?.c?.ifs.get(P.far.port) };
}
