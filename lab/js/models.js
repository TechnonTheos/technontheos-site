// Equipment catalogue. Port layouts and power figures are from the public data sheets.

const range = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${p}${a + i}`);
const fa = (n, p = 'FastEthernet0/') => range(p, 1, n);
const gi = (n, p = 'GigabitEthernet0/') => range(p, 1, n);

// kind: router | l3switch | l2switch | wlc | ap | server | pc | laptop | injector
// poe: {std: most a port can give in watts, budget: total watts}
// needs: watts an access point draws
export const MODELS = {
  'ISR4331': { label: 'ISR 4331 router', kind: 'router', u: 1, group: 'TS Lab',
    ports: ['GigabitEthernet0/0/0', 'GigabitEthernet0/0/1', 'GigabitEthernet0/0/2'], defName: 'Router' },
  '3560-24PS': { label: 'Catalyst 3560-24PS', kind: 'l3switch', u: 1, group: 'TS Lab',
    ports: [...fa(24), ...gi(2)], poe: { std: 15.4, budget: 370, ports: 24 }, defName: 'Switch' },
  '2960-24TT': { label: 'Catalyst 2960-24TT', kind: 'l2switch', u: 1, group: 'TS Lab',
    ports: [...fa(24), ...gi(2)], defName: 'Switch' },
  'WLC-3504': { label: 'WLC 3504 controller', kind: 'wlc', u: 1, group: 'TS Lab',
    ports: range('GigabitEthernet', 1, 4), defName: 'WLC' },
  'LAP': { label: 'Access point', kind: 'ap', u: 0, group: 'TS Lab',
    ports: ['GigabitEthernet0'], needs: 12.95, defName: 'AP' },
  'Server': { label: 'Server', kind: 'server', u: 2, group: 'TS Lab', ports: ['FastEthernet0'], defName: 'SRV' },
  'PC': { label: 'PC', kind: 'pc', u: 0, group: 'TS Lab', ports: ['FastEthernet0'], defName: 'PC' },
  'Laptop': { label: 'Laptop (Wi-Fi)', kind: 'laptop', u: 0, group: 'TS Lab', ports: [], defName: 'LAPTOP' },

  '2811': { label: 'ISR 2811 router', kind: 'router', u: 1, group: 'Physical lab',
    ports: ['FastEthernet0/0', 'FastEthernet0/1'], defName: 'Router' },
  '3750V2-48PS': { label: 'Catalyst 3750V2-48PS', kind: 'l3switch', u: 1, group: 'Physical lab',
    ports: [...range('FastEthernet1/0/', 1, 48), ...range('GigabitEthernet1/0/', 1, 4)],
    poe: { std: 15.4, budget: 370, ports: 48 }, defName: 'Switch' },
  '3560-48TS': { label: 'Catalyst 3560-48TS', kind: 'l3switch', u: 1, group: 'Physical lab',
    ports: [...fa(48), ...gi(4)], defName: 'Switch' },
  '5508': { label: 'WLC 5508 controller', kind: 'wlc', u: 1, group: 'Physical lab',
    ports: range('GigabitEthernet', 1, 8), defName: 'WLC' },
  '3802I': { label: 'Access point 3802I', kind: 'ap', u: 0, group: 'Physical lab',
    ports: ['GigabitEthernet0'], needs: 25.5, defName: 'AP' },
  '3502I': { label: 'Access point 3502I', kind: 'ap', u: 0, group: 'Physical lab',
    ports: ['GigabitEthernet0'], needs: 12.95, defName: 'AP' },
  'Injector': { label: '802.3at power injector', kind: 'injector', u: 0, group: 'Physical lab',
    ports: ['Data-In', 'Power-Out'], poe: { std: 30, budget: 30, ports: 2 }, defName: 'INJ' },
};

export const isSwitch = k => k === 'l3switch' || k === 'l2switch';
export const isIos = k => k === 'router' || isSwitch(k);
export const isHost = k => k === 'pc' || k === 'laptop' || k === 'server' || k === 'ap' || k === 'wlc';

export function portSpeed(name) {
  if (name.startsWith('Ten')) return 10000;
  if (name.startsWith('Gig') || name.startsWith('Data') || name.startsWith('Power')) return 1000;
  return 100;
}
// Capability letters used to decide which commands a model understands.
export function capsOf(model) {
  const k = MODELS[model].kind;
  return k === 'router' ? 'R' : k === 'l3switch' ? 'SM' : k === 'l2switch' ? 'SA' : '';
}
