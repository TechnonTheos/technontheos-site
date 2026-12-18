// Made from the TS Lab build guide (Appendix A and the cabling matrix), not typed by hand.
// Lab credentials are the published ones from the guide. Nothing here comes from a real network.

export const COMMON = {
  router: `hostname <device label>
service timestamps log datetime msec
service timestamps debug datetime msec
service password-encryption
enable secret Cisco123
no ip domain-lookup
ip domain-name corp.local
username admin privilege 15 secret Cisco123
crypto key generate rsa general-keys modulus 1024
ip ssh version 2
banner motd #Authorized access only. All activity is logged.#
ip access-list standard MGMT-ONLY
remark NOC management VLAN only
permit 10.10.99.0 0.0.0.255
deny any
line con 0
logging synchronous
exec-timeout 30 0
line vty 0 4
access-class MGMT-ONLY in
exec-timeout 15 0
login local
transport input ssh`,
  switch: `hostname <device label>
service timestamps log datetime msec
service timestamps debug datetime msec
service password-encryption
enable secret Cisco123
no ip domain-lookup
ip domain-name corp.local
username admin privilege 15 secret Cisco123
crypto key generate rsa general-keys modulus 1024
ip ssh version 2
banner motd #Authorized access only. All activity is logged.#
ip access-list standard MGMT-ONLY
remark NOC management VLAN only
permit 10.10.99.0 0.0.0.255
deny any
line con 0
logging synchronous
exec-timeout 30 0
line vty 0 4
access-class MGMT-ONLY in
exec-timeout 15 0
login local
transport input ssh
line vty 5 15
access-class MGMT-ONLY in
login local
transport input ssh
interface Vlan1
no ip address
shutdown`,
  mgmt: `ntp server 10.30.200.13
logging 10.30.200.13
snmp-server community CorpRO RO
lldp run`,
};

export const CONFIGS = {
  'HQ-EDGE': `interface Loopback0
description Router-ID / management
ip address 10.255.255.1 255.255.255.255
interface GigabitEthernet0/0/2
description Link to HQ-CORE1 Gi0/1
ip address 10.10.255.1 255.255.255.252
ip ospf network point-to-point
no shutdown
ip dhcp excluded-address 10.10.10.1 10.10.10.20
ip dhcp excluded-address 10.10.20.1 10.10.20.20
ip dhcp excluded-address 10.10.30.1 10.10.30.20
ip dhcp excluded-address 10.10.40.1 10.10.40.20
ip dhcp excluded-address 10.10.50.1 10.10.50.20
ip dhcp excluded-address 10.10.150.1 10.10.150.20
ip dhcp pool HQ-SALES
network 10.10.10.0 255.255.255.0
default-router 10.10.10.1
dns-server 10.30.200.11
domain-name corp.local
ip dhcp pool HQ-ENG
network 10.10.20.0 255.255.255.0
default-router 10.10.20.1
dns-server 10.30.200.11
domain-name corp.local
ip dhcp pool HQ-FINANCE
network 10.10.30.0 255.255.255.0
default-router 10.10.30.1
dns-server 10.30.200.11
domain-name corp.local
ip dhcp pool HQ-HR
network 10.10.40.0 255.255.255.0
default-router 10.10.40.1
dns-server 10.30.200.11
domain-name corp.local
ip dhcp pool HQ-WIRELESS
network 10.10.50.0 255.255.255.0
default-router 10.10.50.1
dns-server 10.30.200.11
domain-name corp.local
ip dhcp pool HQ-VOICE
network 10.10.150.0 255.255.255.0
default-router 10.10.150.1
dns-server 10.30.200.11
domain-name corp.local
router ospf 10
router-id 10.255.255.1
auto-cost reference-bandwidth 1000
passive-interface Loopback0
network 10.255.255.1 0.0.0.0 area 0
network 10.10.255.0 0.0.0.3 area 0
interface GigabitEthernet0/0/1
description Metro-E WAN to BRANCH and DC
ip address 10.255.0.1 255.255.255.248
ip ospf priority 255
no shutdown
router ospf 10
network 10.255.0.0 0.0.0.7 area 0
ip access-list standard NAT-INSIDE
permit 10.10.0.0 0.0.255.255
permit 10.20.0.0 0.0.255.255
permit 10.30.0.0 0.0.255.255
interface GigabitEthernet0/0/0
description ISP uplink (Internet)
ip address 203.0.113.2 255.255.255.252
ip nat outside
no shutdown
interface GigabitEthernet0/0/1
ip nat inside
interface GigabitEthernet0/0/2
ip nat inside
ip nat inside source list NAT-INSIDE interface GigabitEthernet0/0/0 overload
ip nat inside source static 10.30.200.20 203.0.113.9
ip route 0.0.0.0 0.0.0.0 203.0.113.1
router ospf 10
default-information originate
ipv6 unicast-routing
interface GigabitEthernet0/0/0
ipv6 address 2001:DB8:CAFE:1::2/64
interface GigabitEthernet0/0/1
ipv6 address 2001:DB8:FFFF::1/64
ipv6 route 2001:DB8:20::/48 2001:DB8:FFFF::2
ipv6 route ::/0 2001:DB8:CAFE:1::1`,
  'HQ-CORE1': `spanning-tree mode rapid-pvst
ip routing
interface Loopback0
ip address 10.255.255.2 255.255.255.255
interface GigabitEthernet0/1
description Link to HQ-EDGE G0/0/2
no switchport
ip address 10.10.255.2 255.255.255.252
ip ospf network point-to-point
interface GigabitEthernet0/2
description Link to HQ-CORE2 Gi0/2
no switchport
ip address 10.10.255.5 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/1
description Link to HQ-DIST1 Gi0/1
no switchport
ip address 10.10.255.9 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/2
description Link to HQ-DIST2 Gi0/1
no switchport
ip address 10.10.255.13 255.255.255.252
ip ospf network point-to-point
router ospf 10
router-id 10.255.255.2
auto-cost reference-bandwidth 1000
network 10.255.255.2 0.0.0.0 area 0
network 10.10.255.0 0.0.0.3 area 0
network 10.10.255.4 0.0.0.3 area 0
network 10.10.255.8 0.0.0.3 area 0
network 10.10.255.12 0.0.0.3 area 0`,
  'HQ-CORE2': `spanning-tree mode rapid-pvst
ip routing
interface Loopback0
ip address 10.255.255.3 255.255.255.255
interface GigabitEthernet0/2
description Link to HQ-CORE1 Gi0/2
no switchport
ip address 10.10.255.6 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/1
description Link to HQ-DIST1 Gi0/2
no switchport
ip address 10.10.255.17 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/2
description Link to HQ-DIST2 Gi0/2
no switchport
ip address 10.10.255.21 255.255.255.252
ip ospf network point-to-point
router ospf 10
router-id 10.255.255.3
auto-cost reference-bandwidth 1000
network 10.255.255.3 0.0.0.0 area 0
network 10.10.255.4 0.0.0.3 area 0
network 10.10.255.16 0.0.0.3 area 0
network 10.10.255.20 0.0.0.3 area 0`,
  'HQ-DIST1': `vtp mode transparent
vlan 10
name SALES
vlan 20
name ENGINEERING
vlan 30
name FINANCE
vlan 40
name HR
vlan 50
name WIRELESS
vlan 99
name MANAGEMENT
vlan 150
name VOICE
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
spanning-tree vlan 10,30,50,99,150 priority 24576
spanning-tree vlan 20,40 priority 28672
interface range FastEthernet0/1 - 4
description Trunks to HQ-ACC1 - HQ-ACC4
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,30,40,50,99,150,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/21 - 22
description Po1 members to HQ-DIST2
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,30,40,50,99,150,1000
switchport mode trunk
switchport nonegotiate
channel-group 1 mode active
interface Port-channel1
description EtherChannel (LACP) to HQ-DIST2
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,30,40,50,99,150,1000
switchport mode trunk
switchport nonegotiate
interface FastEthernet0/10
description HQ-WLC management/data port
switchport access vlan 50
switchport mode access
spanning-tree portfast
interface range FastEthernet0/5 - 9
switchport access vlan 999
switchport mode access
shutdown
interface range FastEthernet0/11 - 20
switchport access vlan 999
switchport mode access
shutdown
interface range FastEthernet0/23 - 24
switchport access vlan 999
switchport mode access
shutdown
ip routing
interface Loopback0
ip address 10.255.255.4 255.255.255.255
interface GigabitEthernet0/1
description Link to HQ-CORE1
no switchport
ip address 10.10.255.10 255.255.255.252
ip ospf network point-to-point
interface GigabitEthernet0/2
description Link to HQ-CORE2
no switchport
ip address 10.10.255.18 255.255.255.252
ip ospf network point-to-point
interface Vlan10
description SALES gateway
ip address 10.10.10.2 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 10 ip 10.10.10.1
standby 10 priority 110
standby 10 preempt
interface Vlan20
description ENGINEERING gateway
ip address 10.10.20.2 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 20 ip 10.10.20.1
standby 20 priority 100
standby 20 preempt
interface Vlan30
description FINANCE gateway
ip address 10.10.30.2 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 30 ip 10.10.30.1
standby 30 priority 110
standby 30 preempt
interface Vlan40
description HR gateway
ip address 10.10.40.2 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 40 ip 10.10.40.1
standby 40 priority 100
standby 40 preempt
interface Vlan50
description WIRELESS gateway
ip address 10.10.50.2 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 50 ip 10.10.50.1
standby 50 priority 110
standby 50 preempt
interface Vlan99
description MANAGEMENT gateway
ip address 10.10.99.2 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 99 ip 10.10.99.1
standby 99 priority 110
standby 99 preempt
interface Vlan150
description VOICE gateway
ip address 10.10.150.2 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 150 ip 10.10.150.1
standby 150 priority 110
standby 150 preempt
router ospf 10
router-id 10.255.255.4
auto-cost reference-bandwidth 1000
passive-interface Vlan10
passive-interface Vlan20
passive-interface Vlan30
passive-interface Vlan40
passive-interface Vlan50
passive-interface Vlan99
passive-interface Vlan150
network 10.255.255.4 0.0.0.0 area 0
network 10.10.255.8 0.0.0.3 area 0
network 10.10.255.16 0.0.0.3 area 0
network 10.10.10.0 0.0.0.255 area 0
network 10.10.20.0 0.0.0.255 area 0
network 10.10.30.0 0.0.0.255 area 0
network 10.10.40.0 0.0.0.255 area 0
network 10.10.50.0 0.0.0.255 area 0
network 10.10.99.0 0.0.0.255 area 0
network 10.10.150.0 0.0.0.255 area 0`,
  'HQ-DIST2': `vtp mode transparent
vlan 10
name SALES
vlan 20
name ENGINEERING
vlan 30
name FINANCE
vlan 40
name HR
vlan 50
name WIRELESS
vlan 99
name MANAGEMENT
vlan 150
name VOICE
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
spanning-tree vlan 20,40 priority 24576
spanning-tree vlan 10,30,50,99,150 priority 28672
interface range FastEthernet0/1 - 4
description Trunks to HQ-ACC1 - HQ-ACC4
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,30,40,50,99,150,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/21 - 22
description Po1 members to HQ-DIST1
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,30,40,50,99,150,1000
switchport mode trunk
switchport nonegotiate
channel-group 1 mode active
interface Port-channel1
description EtherChannel (LACP) to HQ-DIST1
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,30,40,50,99,150,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/5 - 20
switchport access vlan 999
switchport mode access
shutdown
interface range FastEthernet0/23 - 24
switchport access vlan 999
switchport mode access
shutdown
ip routing
interface Loopback0
ip address 10.255.255.5 255.255.255.255
interface GigabitEthernet0/1
description Link to HQ-CORE1
no switchport
ip address 10.10.255.14 255.255.255.252
ip ospf network point-to-point
interface GigabitEthernet0/2
description Link to HQ-CORE2
no switchport
ip address 10.10.255.22 255.255.255.252
ip ospf network point-to-point
interface Vlan10
description SALES gateway
ip address 10.10.10.3 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 10 ip 10.10.10.1
standby 10 priority 100
standby 10 preempt
interface Vlan20
description ENGINEERING gateway
ip address 10.10.20.3 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 20 ip 10.10.20.1
standby 20 priority 110
standby 20 preempt
interface Vlan30
description FINANCE gateway
ip address 10.10.30.3 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 30 ip 10.10.30.1
standby 30 priority 100
standby 30 preempt
interface Vlan40
description HR gateway
ip address 10.10.40.3 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 40 ip 10.10.40.1
standby 40 priority 110
standby 40 preempt
interface Vlan50
description WIRELESS gateway
ip address 10.10.50.3 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 50 ip 10.10.50.1
standby 50 priority 100
standby 50 preempt
interface Vlan99
description MANAGEMENT gateway
ip address 10.10.99.3 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 99 ip 10.10.99.1
standby 99 priority 100
standby 99 preempt
interface Vlan150
description VOICE gateway
ip address 10.10.150.3 255.255.255.0
ip helper-address 10.255.255.1
standby version 2
standby 150 ip 10.10.150.1
standby 150 priority 100
standby 150 preempt
router ospf 10
router-id 10.255.255.5
auto-cost reference-bandwidth 1000
passive-interface Vlan10
passive-interface Vlan20
passive-interface Vlan30
passive-interface Vlan40
passive-interface Vlan50
passive-interface Vlan99
passive-interface Vlan150
network 10.255.255.5 0.0.0.0 area 0
network 10.10.255.12 0.0.0.3 area 0
network 10.10.255.20 0.0.0.3 area 0
network 10.10.10.0 0.0.0.255 area 0
network 10.10.20.0 0.0.0.255 area 0
network 10.10.30.0 0.0.0.255 area 0
network 10.10.40.0 0.0.0.255 area 0
network 10.10.50.0 0.0.0.255 area 0
network 10.10.99.0 0.0.0.255 area 0
network 10.10.150.0 0.0.0.255 area 0`,
  'HQ-ACC1': `vtp mode transparent
vlan 10
name SALES
vlan 20
name ENGINEERING
vlan 30
name FINANCE
vlan 40
name HR
vlan 50
name WIRELESS
vlan 99
name MANAGEMENT
vlan 150
name VOICE
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
interface range GigabitEthernet0/1 - 2
description Uplinks to HQ-DIST1 (Gi0/1) and HQ-DIST2 (Gi0/2)
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,30,40,50,99,150,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/1 - 12
description HQ Sales users
switchport access vlan 10
switchport mode access
switchport voice vlan 150
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/13 - 23
description HQ Engineering users
switchport access vlan 20
switchport mode access
switchport voice vlan 150
spanning-tree portfast
spanning-tree bpduguard enable
interface FastEthernet0/24
description HQ-LAP1
switchport access vlan 50
switchport mode access
spanning-tree portfast
interface Vlan99
description Management
ip address 10.10.99.11 255.255.255.0
no shutdown
ip default-gateway 10.10.99.1
interface range FastEthernet0/1 - 12
switchport port-security
switchport port-security maximum 2
switchport port-security mac-address sticky
switchport port-security violation shutdown
interface range FastEthernet0/13 - 23
switchport port-security
switchport port-security maximum 2
switchport port-security mac-address sticky
switchport port-security violation shutdown`,
  'HQ-ACC2': `vtp mode transparent
vlan 10
name SALES
vlan 20
name ENGINEERING
vlan 30
name FINANCE
vlan 40
name HR
vlan 50
name WIRELESS
vlan 99
name MANAGEMENT
vlan 150
name VOICE
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
interface range GigabitEthernet0/1 - 2
description Uplinks to HQ-DIST1 (Gi0/1) and HQ-DIST2 (Gi0/2)
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,30,40,50,99,150,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/1 - 11
description HQ Sales users
switchport access vlan 10
switchport mode access
switchport voice vlan 150
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/12 - 22
description HQ Engineering users
switchport access vlan 20
switchport mode access
switchport voice vlan 150
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/23 - 24
description UNUSED
switchport access vlan 999
switchport mode access
shutdown
interface Vlan99
description Management
ip address 10.10.99.12 255.255.255.0
no shutdown
ip default-gateway 10.10.99.1
interface range FastEthernet0/1 - 11
switchport port-security
switchport port-security maximum 2
switchport port-security mac-address sticky
switchport port-security violation shutdown
interface range FastEthernet0/12 - 22
switchport port-security
switchport port-security maximum 2
switchport port-security mac-address sticky
switchport port-security violation shutdown`,
  'HQ-ACC3': `vtp mode transparent
vlan 10
name SALES
vlan 20
name ENGINEERING
vlan 30
name FINANCE
vlan 40
name HR
vlan 50
name WIRELESS
vlan 99
name MANAGEMENT
vlan 150
name VOICE
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
interface range GigabitEthernet0/1 - 2
description Uplinks to HQ-DIST1 (Gi0/1) and HQ-DIST2 (Gi0/2)
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,30,40,50,99,150,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/1 - 12
description HQ Finance users
switchport access vlan 30
switchport mode access
switchport voice vlan 150
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/13 - 23
description HQ HR users
switchport access vlan 40
switchport mode access
switchport voice vlan 150
spanning-tree portfast
spanning-tree bpduguard enable
interface FastEthernet0/24
description HQ-LAP2
switchport access vlan 50
switchport mode access
spanning-tree portfast
interface Vlan99
description Management
ip address 10.10.99.13 255.255.255.0
no shutdown
ip default-gateway 10.10.99.1
interface range FastEthernet0/1 - 12
switchport port-security
switchport port-security maximum 2
switchport port-security mac-address sticky
switchport port-security violation shutdown
interface range FastEthernet0/13 - 23
switchport port-security
switchport port-security maximum 2
switchport port-security mac-address sticky
switchport port-security violation shutdown`,
  'HQ-ACC4': `vtp mode transparent
vlan 10
name SALES
vlan 20
name ENGINEERING
vlan 30
name FINANCE
vlan 40
name HR
vlan 50
name WIRELESS
vlan 99
name MANAGEMENT
vlan 150
name VOICE
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
interface range GigabitEthernet0/1 - 2
description Uplinks to HQ-DIST1 (Gi0/1) and HQ-DIST2 (Gi0/2)
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,30,40,50,99,150,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/1 - 11
description HQ Finance users
switchport access vlan 30
switchport mode access
switchport voice vlan 150
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/12 - 22
description HQ HR users
switchport access vlan 40
switchport mode access
switchport voice vlan 150
spanning-tree portfast
spanning-tree bpduguard enable
interface FastEthernet0/23
description HQ-NOC-PC
switchport access vlan 99
switchport mode access
spanning-tree portfast
spanning-tree bpduguard enable
interface FastEthernet0/24
description UNUSED
switchport access vlan 999
switchport mode access
shutdown
interface Vlan99
description Management
ip address 10.10.99.14 255.255.255.0
no shutdown
ip default-gateway 10.10.99.1
interface range FastEthernet0/1 - 11
switchport port-security
switchport port-security maximum 2
switchport port-security mac-address sticky
switchport port-security violation shutdown
interface range FastEthernet0/12 - 22
switchport port-security
switchport port-security maximum 2
switchport port-security mac-address sticky
switchport port-security violation shutdown`,
  'DC-EDGE': `interface Loopback0
ip address 10.255.255.21 255.255.255.255
interface GigabitEthernet0/0/0
description Metro-E WAN
ip address 10.255.0.3 255.255.255.248
no shutdown
interface GigabitEthernet0/0/1
description Link to DC-LEAF4 (border leaf) Fa0/24
ip address 10.30.255.1 255.255.255.252
ip ospf network point-to-point
no shutdown
interface GigabitEthernet0/0/2
description Link to DC-LEAF3 (border leaf) Fa0/24
ip address 10.30.255.5 255.255.255.252
ip ospf network point-to-point
no shutdown
router ospf 10
router-id 10.255.255.21
auto-cost reference-bandwidth 1000
network 10.255.255.21 0.0.0.0 area 0
network 10.255.0.0 0.0.0.7 area 0
network 10.30.255.0 0.0.0.3 area 0
network 10.30.255.4 0.0.0.3 area 0
ipv6 unicast-routing
interface GigabitEthernet0/0/0
ipv6 address 2001:DB8:FFFF::3/64
ipv6 route ::/0 2001:DB8:FFFF::1`,
  'DC-SPINE1': `spanning-tree mode rapid-pvst
ip routing
interface Loopback0
ip address 10.255.255.22 255.255.255.255
interface FastEthernet0/1
description Fabric link to DC-LEAF1 Gi0/1
no switchport
ip address 10.30.254.1 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/2
description Fabric link to DC-LEAF2 Gi0/1
no switchport
ip address 10.30.254.5 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/3
description Fabric link to DC-LEAF3 Gi0/1
no switchport
ip address 10.30.254.9 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/4
description Fabric link to DC-LEAF4 Gi0/1
no switchport
ip address 10.30.254.13 255.255.255.252
ip ospf network point-to-point
interface range FastEthernet0/5 - 24
switchport access vlan 999
switchport mode access
shutdown
router ospf 10
router-id 10.255.255.22
auto-cost reference-bandwidth 1000
network 10.255.255.22 0.0.0.0 area 0
network 10.30.254.0 0.0.0.3 area 0
network 10.30.254.4 0.0.0.3 area 0
network 10.30.254.8 0.0.0.3 area 0
network 10.30.254.12 0.0.0.3 area 0`,
  'DC-SPINE2': `spanning-tree mode rapid-pvst
ip routing
interface Loopback0
ip address 10.255.255.23 255.255.255.255
interface FastEthernet0/1
description Fabric link to DC-LEAF1 Gi0/2
no switchport
ip address 10.30.254.17 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/2
description Fabric link to DC-LEAF2 Gi0/2
no switchport
ip address 10.30.254.21 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/3
description Fabric link to DC-LEAF3 Gi0/2
no switchport
ip address 10.30.254.25 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/4
description Fabric link to DC-LEAF4 Gi0/2
no switchport
ip address 10.30.254.29 255.255.255.252
ip ospf network point-to-point
interface range FastEthernet0/5 - 24
switchport access vlan 999
switchport mode access
shutdown
router ospf 10
router-id 10.255.255.23
auto-cost reference-bandwidth 1000
network 10.255.255.23 0.0.0.0 area 0
network 10.30.254.16 0.0.0.3 area 0
network 10.30.254.20 0.0.0.3 area 0
network 10.30.254.24 0.0.0.3 area 0
network 10.30.254.28 0.0.0.3 area 0`,
  'DC-LEAF1': `vtp mode transparent
vlan 110
name DEV
vlan 999
name PARKING
spanning-tree mode rapid-pvst
ip routing
ip access-list extended DEV-IN
remark Developers may not reach the management server DC-MGMT-SRV
deny ip 10.30.110.0 0.0.0.255 host 10.30.200.13
permit ip any any
interface Loopback0
ip address 10.255.255.24 255.255.255.255
interface GigabitEthernet0/1
description Fabric link to DC-SPINE1 Fa0/1
no switchport
ip address 10.30.254.2 255.255.255.252
ip ospf network point-to-point
interface GigabitEthernet0/2
description Fabric link to DC-SPINE2 Fa0/1
no switchport
ip address 10.30.254.18 255.255.255.252
ip ospf network point-to-point
interface range FastEthernet0/1 - 17
description DC DEV users
switchport access vlan 110
switchport mode access
spanning-tree portfast
interface range FastEthernet0/18 - 24
switchport access vlan 999
switchport mode access
shutdown
interface Vlan110
description DEV gateway
ip address 10.30.110.1 255.255.255.0
ip helper-address 10.30.200.10
ip access-group DEV-IN in
no shutdown
router ospf 10
router-id 10.255.255.24
auto-cost reference-bandwidth 1000
passive-interface Vlan110
network 10.255.255.24 0.0.0.0 area 0
network 10.30.254.0 0.0.0.3 area 0
network 10.30.254.16 0.0.0.3 area 0
network 10.30.110.0 0.0.0.255 area 0
maximum-paths 4`,
  'DC-LEAF2': `vtp mode transparent
vlan 120
name IT
vlan 999
name PARKING
spanning-tree mode rapid-pvst
ip routing
interface Loopback0
ip address 10.255.255.25 255.255.255.255
interface GigabitEthernet0/1
description Fabric link to DC-SPINE1 Fa0/2
no switchport
ip address 10.30.254.6 255.255.255.252
ip ospf network point-to-point
interface GigabitEthernet0/2
description Fabric link to DC-SPINE2 Fa0/2
no switchport
ip address 10.30.254.22 255.255.255.252
ip ospf network point-to-point
interface range FastEthernet0/1 - 17
description DC IT users
switchport access vlan 120
switchport mode access
spanning-tree portfast
interface range FastEthernet0/18 - 24
switchport access vlan 999
switchport mode access
shutdown
interface Vlan120
description IT gateway
ip address 10.30.120.1 255.255.255.0
ip helper-address 10.30.200.10
no shutdown
router ospf 10
router-id 10.255.255.25
auto-cost reference-bandwidth 1000
passive-interface Vlan120
network 10.255.255.25 0.0.0.0 area 0
network 10.30.254.4 0.0.0.3 area 0
network 10.30.254.20 0.0.0.3 area 0
network 10.30.120.0 0.0.0.255 area 0
maximum-paths 4`,
  'DC-LEAF3': `vtp mode transparent
vlan 130
name SUPPORT
vlan 999
name PARKING
spanning-tree mode rapid-pvst
ip routing
interface Loopback0
ip address 10.255.255.26 255.255.255.255
interface GigabitEthernet0/1
description Fabric link to DC-SPINE1 Fa0/3
no switchport
ip address 10.30.254.10 255.255.255.252
ip ospf network point-to-point
interface GigabitEthernet0/2
description Fabric link to DC-SPINE2 Fa0/3
no switchport
ip address 10.30.254.26 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/24
description Border link to DC-EDGE G0/0/2
no switchport
ip address 10.30.255.6 255.255.255.252
ip ospf network point-to-point
interface range FastEthernet0/1 - 16
description DC SUPPORT users
switchport access vlan 130
switchport mode access
spanning-tree portfast
interface range FastEthernet0/17 - 23
switchport access vlan 999
switchport mode access
shutdown
interface Vlan130
description SUPPORT gateway
ip address 10.30.130.1 255.255.255.0
ip helper-address 10.30.200.10
no shutdown
router ospf 10
router-id 10.255.255.26
auto-cost reference-bandwidth 1000
passive-interface Vlan130
network 10.255.255.26 0.0.0.0 area 0
network 10.30.254.8 0.0.0.3 area 0
network 10.30.254.24 0.0.0.3 area 0
network 10.30.255.4 0.0.0.3 area 0
network 10.30.130.0 0.0.0.255 area 0
maximum-paths 4`,
  'DC-LEAF4': `vtp mode transparent
vlan 200
name SERVERS
vlan 999
name PARKING
spanning-tree mode rapid-pvst
ip routing
interface Loopback0
ip address 10.255.255.27 255.255.255.255
interface GigabitEthernet0/1
description Fabric link to DC-SPINE1 Fa0/4
no switchport
ip address 10.30.254.14 255.255.255.252
ip ospf network point-to-point
interface GigabitEthernet0/2
description Fabric link to DC-SPINE2 Fa0/4
no switchport
ip address 10.30.254.30 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/24
description Border link to DC-EDGE G0/0/1
no switchport
ip address 10.30.255.2 255.255.255.252
ip ospf network point-to-point
interface range FastEthernet0/1 - 5
description Server farm
switchport access vlan 200
switchport mode access
spanning-tree portfast
interface range FastEthernet0/6 - 23
switchport access vlan 999
switchport mode access
shutdown
interface Vlan200
description SERVERS gateway
ip address 10.30.200.1 255.255.255.0
no shutdown
router ospf 10
router-id 10.255.255.27
auto-cost reference-bandwidth 1000
passive-interface Vlan200
network 10.255.255.27 0.0.0.0 area 0
network 10.30.254.12 0.0.0.3 area 0
network 10.30.254.28 0.0.0.3 area 0
network 10.30.255.0 0.0.0.3 area 0
network 10.30.200.0 0.0.0.255 area 0
maximum-paths 4`,
  'BR-EDGE': `ip dhcp excluded-address 10.20.10.1 10.20.10.20
ip dhcp excluded-address 10.20.20.1 10.20.20.20
ip dhcp excluded-address 10.20.70.1 10.20.70.20
ip dhcp excluded-address 10.20.80.1 10.20.80.20
ip dhcp pool BR-SALES
network 10.20.10.0 255.255.255.0
default-router 10.20.10.1
dns-server 10.30.200.11
domain-name corp.local
ip dhcp pool BR-OPS
network 10.20.20.0 255.255.255.0
default-router 10.20.20.1
dns-server 10.30.200.11
domain-name corp.local
ip dhcp pool BR-GUEST
network 10.20.70.0 255.255.255.0
default-router 10.20.70.1
dns-server 10.30.200.11
ip dhcp pool BR-KIOSK
network 10.20.80.0 255.255.255.0
default-router 10.20.80.1
dns-server 10.30.200.11
ip access-list extended GUEST-IN
remark Guests: DHCP, DNS and gateway ping only toward corp; Internet allowed
permit udp any any eq bootps
permit udp 10.20.70.0 0.0.0.255 host 10.30.200.11 eq domain
permit icmp 10.20.70.0 0.0.0.255 host 10.20.70.1
deny ip 10.20.70.0 0.0.0.255 10.0.0.0 0.255.255.255
permit ip 10.20.70.0 0.0.0.255 any
interface Loopback0
ip address 10.255.255.11 255.255.255.255
interface GigabitEthernet0/0/0
description Metro-E WAN
ip address 10.255.0.2 255.255.255.248
no shutdown
interface GigabitEthernet0/0/1
description Link to BR-CORE Gi0/1
ip address 10.20.255.1 255.255.255.252
ip ospf network point-to-point
no shutdown
interface GigabitEthernet0/0/2
description Trunk to BR-GUEST-SW (router-on-a-stick)
no ip address
no shutdown
interface GigabitEthernet0/0/2.70
description GUEST VLAN 70
encapsulation dot1Q 70
ip address 10.20.70.1 255.255.255.0
ip access-group GUEST-IN in
interface GigabitEthernet0/0/2.80
description KIOSK VLAN 80
encapsulation dot1Q 80
ip address 10.20.80.1 255.255.255.0
interface GigabitEthernet0/0/2.1000
description Native VLAN
encapsulation dot1Q 1000 native
router ospf 10
router-id 10.255.255.11
auto-cost reference-bandwidth 1000
passive-interface GigabitEthernet0/0/2.70
passive-interface GigabitEthernet0/0/2.80
network 10.255.255.11 0.0.0.0 area 0
network 10.255.0.0 0.0.0.7 area 0
network 10.20.255.0 0.0.0.3 area 0
network 10.20.70.0 0.0.0.255 area 0
network 10.20.80.0 0.0.0.255 area 0
ip route 0.0.0.0 0.0.0.0 10.255.0.1 250
ipv6 unicast-routing
interface GigabitEthernet0/0/0
ipv6 address 2001:DB8:FFFF::2/64
interface GigabitEthernet0/0/2.70
ipv6 address 2001:DB8:20:70::1/64
ipv6 route ::/0 2001:DB8:FFFF::1`,
  'BR-CORE': `spanning-tree mode rapid-pvst
ip routing
interface Loopback0
ip address 10.255.255.12 255.255.255.255
interface GigabitEthernet0/1
description Link to BR-EDGE G0/0/1
no switchport
ip address 10.20.255.2 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/1
description Link to BR-DIST1 Gi0/1
no switchport
ip address 10.20.255.5 255.255.255.252
ip ospf network point-to-point
interface FastEthernet0/2
description Link to BR-DIST2 Gi0/1
no switchport
ip address 10.20.255.9 255.255.255.252
ip ospf network point-to-point
router ospf 10
router-id 10.255.255.12
auto-cost reference-bandwidth 1000
network 10.255.255.12 0.0.0.0 area 0
network 10.20.255.0 0.0.0.3 area 0
network 10.20.255.4 0.0.0.3 area 0
network 10.20.255.8 0.0.0.3 area 0`,
  'BR-DIST1': `vtp mode transparent
vlan 10
name SALES
vlan 20
name OPERATIONS
vlan 99
name MANAGEMENT
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
spanning-tree vlan 10,99 priority 24576
spanning-tree vlan 20 priority 28672
interface range FastEthernet0/1 - 3
description Trunks to BR-ACC1 - BR-ACC3
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,99,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/21 - 22
description Po1 members
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,99,1000
switchport mode trunk
switchport nonegotiate
channel-group 1 mode desirable
interface Port-channel1
description PAgP EtherChannel to BR-DIST2
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,99,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/4 - 20
switchport access vlan 999
switchport mode access
shutdown
interface range FastEthernet0/23 - 24
switchport access vlan 999
switchport mode access
shutdown
interface GigabitEthernet0/2
switchport access vlan 999
switchport mode access
shutdown
ip routing
interface Loopback0
ip address 10.255.255.13 255.255.255.255
interface GigabitEthernet0/1
description Link to BR-CORE
no switchport
ip address 10.20.255.6 255.255.255.252
ip ospf network point-to-point
interface Vlan10
description SALES gateway
ip address 10.20.10.2 255.255.255.0
ip helper-address 10.20.255.1
standby version 2
standby 10 ip 10.20.10.1
standby 10 priority 110
standby 10 preempt
interface Vlan20
description OPERATIONS gateway
ip address 10.20.20.2 255.255.255.0
ip helper-address 10.20.255.1
standby version 2
standby 20 ip 10.20.20.1
standby 20 priority 100
standby 20 preempt
interface Vlan99
description MANAGEMENT gateway
ip address 10.20.99.2 255.255.255.0
ip helper-address 10.20.255.1
standby version 2
standby 99 ip 10.20.99.1
standby 99 priority 110
standby 99 preempt
router ospf 10
router-id 10.255.255.13
auto-cost reference-bandwidth 1000
passive-interface Vlan10
passive-interface Vlan20
passive-interface Vlan99
network 10.255.255.13 0.0.0.0 area 0
network 10.20.255.4 0.0.0.3 area 0
network 10.20.10.0 0.0.0.255 area 0
network 10.20.20.0 0.0.0.255 area 0
network 10.20.99.0 0.0.0.255 area 0`,
  'BR-DIST2': `vtp mode transparent
vlan 10
name SALES
vlan 20
name OPERATIONS
vlan 99
name MANAGEMENT
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
spanning-tree vlan 20 priority 24576
spanning-tree vlan 10,99 priority 28672
interface range FastEthernet0/1 - 3
description Trunks to BR-ACC1 - BR-ACC3
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,99,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/21 - 22
description Po1 members
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,99,1000
switchport mode trunk
switchport nonegotiate
channel-group 1 mode desirable
interface Port-channel1
description PAgP EtherChannel to BR-DIST1
switchport trunk encapsulation dot1q
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,99,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/4 - 20
switchport access vlan 999
switchport mode access
shutdown
interface range FastEthernet0/23 - 24
switchport access vlan 999
switchport mode access
shutdown
interface GigabitEthernet0/2
switchport access vlan 999
switchport mode access
shutdown
ip routing
interface Loopback0
ip address 10.255.255.14 255.255.255.255
interface GigabitEthernet0/1
description Link to BR-CORE
no switchport
ip address 10.20.255.10 255.255.255.252
ip ospf network point-to-point
interface Vlan10
description SALES gateway
ip address 10.20.10.3 255.255.255.0
ip helper-address 10.20.255.1
standby version 2
standby 10 ip 10.20.10.1
standby 10 priority 100
standby 10 preempt
interface Vlan20
description OPERATIONS gateway
ip address 10.20.20.3 255.255.255.0
ip helper-address 10.20.255.1
standby version 2
standby 20 ip 10.20.20.1
standby 20 priority 110
standby 20 preempt
interface Vlan99
description MANAGEMENT gateway
ip address 10.20.99.3 255.255.255.0
ip helper-address 10.20.255.1
standby version 2
standby 99 ip 10.20.99.1
standby 99 priority 100
standby 99 preempt
router ospf 10
router-id 10.255.255.14
auto-cost reference-bandwidth 1000
passive-interface Vlan10
passive-interface Vlan20
passive-interface Vlan99
network 10.255.255.14 0.0.0.0 area 0
network 10.20.255.8 0.0.0.3 area 0
network 10.20.10.0 0.0.0.255 area 0
network 10.20.20.0 0.0.0.255 area 0
network 10.20.99.0 0.0.0.255 area 0`,
  'BR-ACC1': `vtp mode transparent
vlan 10
name SALES
vlan 20
name OPERATIONS
vlan 99
name MANAGEMENT
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
interface range GigabitEthernet0/1 - 2
description Uplinks to BR-DIST1 (Gi0/1) and BR-DIST2 (Gi0/2)
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,99,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/1 - 9
description Branch Sales users
switchport access vlan 10
switchport mode access
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/10 - 18
description Branch Operations users
switchport access vlan 20
switchport mode access
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/19 - 24
description UNUSED
switchport access vlan 999
switchport mode access
shutdown
interface Vlan99
description Management
ip address 10.20.99.11 255.255.255.0
no shutdown
ip default-gateway 10.20.99.1
interface range GigabitEthernet0/1 - 2
ip dhcp snooping trust
ip dhcp snooping vlan 10,20
no ip dhcp snooping information option
ip dhcp snooping`,
  'BR-ACC2': `vtp mode transparent
vlan 10
name SALES
vlan 20
name OPERATIONS
vlan 99
name MANAGEMENT
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
interface range GigabitEthernet0/1 - 2
description Uplinks to BR-DIST1 (Gi0/1) and BR-DIST2 (Gi0/2)
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,99,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/1 - 9
description Branch Sales users
switchport access vlan 10
switchport mode access
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/10 - 18
description Branch Operations users
switchport access vlan 20
switchport mode access
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/19 - 24
description UNUSED
switchport access vlan 999
switchport mode access
shutdown
interface Vlan99
description Management
ip address 10.20.99.12 255.255.255.0
no shutdown
ip default-gateway 10.20.99.1
interface range GigabitEthernet0/1 - 2
ip dhcp snooping trust
ip dhcp snooping vlan 10,20
no ip dhcp snooping information option
ip dhcp snooping`,
  'BR-ACC3': `vtp mode transparent
vlan 10
name SALES
vlan 20
name OPERATIONS
vlan 99
name MANAGEMENT
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
interface range GigabitEthernet0/1 - 2
description Uplinks to BR-DIST1 (Gi0/1) and BR-DIST2 (Gi0/2)
switchport trunk native vlan 1000
switchport trunk allowed vlan 10,20,99,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/1 - 9
description Branch Sales users
switchport access vlan 10
switchport mode access
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/10 - 18
description Branch Operations users
switchport access vlan 20
switchport mode access
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/19 - 24
description UNUSED
switchport access vlan 999
switchport mode access
shutdown
interface Vlan99
description Management
ip address 10.20.99.13 255.255.255.0
no shutdown
ip default-gateway 10.20.99.1
interface range GigabitEthernet0/1 - 2
ip dhcp snooping trust
ip dhcp snooping vlan 10,20
no ip dhcp snooping information option
ip dhcp snooping`,
  'BR-GUEST-SW': `vtp mode transparent
vlan 70
name GUEST
vlan 80
name KIOSK
vlan 999
name PARKING
vlan 1000
name NATIVE
spanning-tree mode rapid-pvst
interface GigabitEthernet0/1
description Trunk to BR-EDGE G0/0/2
switchport trunk native vlan 1000
switchport trunk allowed vlan 70,80,1000
switchport mode trunk
switchport nonegotiate
interface range FastEthernet0/1 - 4
description Guest desks
switchport access vlan 70
switchport mode access
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/5 - 6
description Lobby kiosks
switchport access vlan 80
switchport mode access
spanning-tree portfast
spanning-tree bpduguard enable
interface range FastEthernet0/7 - 24
switchport access vlan 999
switchport mode access
shutdown
interface GigabitEthernet0/2
switchport access vlan 999
switchport mode access
shutdown`,
};

// The 46 infrastructure links, in the guide's order.
export const LINKS = [
  ['ISP-RTR', 'GigabitEthernet0/0/1', 'INET-SW', 'GigabitEthernet0/1'],
  ['HQ-EDGE', 'GigabitEthernet0/0/0', 'ISP-RTR', 'GigabitEthernet0/0/0'],
  ['HQ-EDGE', 'GigabitEthernet0/0/1', 'WAN-METRO-SW', 'FastEthernet0/1'],
  ['HQ-EDGE', 'GigabitEthernet0/0/2', 'HQ-CORE1', 'GigabitEthernet0/1'],
  ['HQ-CORE1', 'GigabitEthernet0/2', 'HQ-CORE2', 'GigabitEthernet0/2'],
  ['HQ-CORE1', 'FastEthernet0/1', 'HQ-DIST1', 'GigabitEthernet0/1'],
  ['HQ-CORE1', 'FastEthernet0/2', 'HQ-DIST2', 'GigabitEthernet0/1'],
  ['HQ-CORE2', 'FastEthernet0/1', 'HQ-DIST1', 'GigabitEthernet0/2'],
  ['HQ-CORE2', 'FastEthernet0/2', 'HQ-DIST2', 'GigabitEthernet0/2'],
  ['HQ-DIST1', 'FastEthernet0/21', 'HQ-DIST2', 'FastEthernet0/21'],
  ['HQ-DIST1', 'FastEthernet0/22', 'HQ-DIST2', 'FastEthernet0/22'],
  ['HQ-DIST1', 'FastEthernet0/10', 'HQ-WLC', 'GigabitEthernet1'],
  ['HQ-ACC1', 'GigabitEthernet0/1', 'HQ-DIST1', 'FastEthernet0/1'],
  ['HQ-ACC1', 'GigabitEthernet0/2', 'HQ-DIST2', 'FastEthernet0/1'],
  ['HQ-ACC2', 'GigabitEthernet0/1', 'HQ-DIST1', 'FastEthernet0/2'],
  ['HQ-ACC2', 'GigabitEthernet0/2', 'HQ-DIST2', 'FastEthernet0/2'],
  ['HQ-ACC3', 'GigabitEthernet0/1', 'HQ-DIST1', 'FastEthernet0/3'],
  ['HQ-ACC3', 'GigabitEthernet0/2', 'HQ-DIST2', 'FastEthernet0/3'],
  ['HQ-ACC4', 'GigabitEthernet0/1', 'HQ-DIST1', 'FastEthernet0/4'],
  ['HQ-ACC4', 'GigabitEthernet0/2', 'HQ-DIST2', 'FastEthernet0/4'],
  ['HQ-ACC1', 'FastEthernet0/24', 'HQ-LAP1', 'GigabitEthernet0'],
  ['HQ-ACC3', 'FastEthernet0/24', 'HQ-LAP2', 'GigabitEthernet0'],
  ['BR-EDGE', 'GigabitEthernet0/0/0', 'WAN-METRO-SW', 'FastEthernet0/2'],
  ['BR-EDGE', 'GigabitEthernet0/0/1', 'BR-CORE', 'GigabitEthernet0/1'],
  ['BR-EDGE', 'GigabitEthernet0/0/2', 'BR-GUEST-SW', 'GigabitEthernet0/1'],
  ['BR-CORE', 'FastEthernet0/1', 'BR-DIST1', 'GigabitEthernet0/1'],
  ['BR-CORE', 'FastEthernet0/2', 'BR-DIST2', 'GigabitEthernet0/1'],
  ['BR-DIST1', 'FastEthernet0/21', 'BR-DIST2', 'FastEthernet0/21'],
  ['BR-DIST1', 'FastEthernet0/22', 'BR-DIST2', 'FastEthernet0/22'],
  ['BR-ACC1', 'GigabitEthernet0/1', 'BR-DIST1', 'FastEthernet0/1'],
  ['BR-ACC1', 'GigabitEthernet0/2', 'BR-DIST2', 'FastEthernet0/1'],
  ['BR-ACC2', 'GigabitEthernet0/1', 'BR-DIST1', 'FastEthernet0/2'],
  ['BR-ACC2', 'GigabitEthernet0/2', 'BR-DIST2', 'FastEthernet0/2'],
  ['BR-ACC3', 'GigabitEthernet0/1', 'BR-DIST1', 'FastEthernet0/3'],
  ['BR-ACC3', 'GigabitEthernet0/2', 'BR-DIST2', 'FastEthernet0/3'],
  ['DC-EDGE', 'GigabitEthernet0/0/0', 'WAN-METRO-SW', 'FastEthernet0/3'],
  ['DC-EDGE', 'GigabitEthernet0/0/1', 'DC-LEAF4', 'FastEthernet0/24'],
  ['DC-EDGE', 'GigabitEthernet0/0/2', 'DC-LEAF3', 'FastEthernet0/24'],
  ['DC-SPINE1', 'FastEthernet0/1', 'DC-LEAF1', 'GigabitEthernet0/1'],
  ['DC-SPINE1', 'FastEthernet0/2', 'DC-LEAF2', 'GigabitEthernet0/1'],
  ['DC-SPINE1', 'FastEthernet0/3', 'DC-LEAF3', 'GigabitEthernet0/1'],
  ['DC-SPINE1', 'FastEthernet0/4', 'DC-LEAF4', 'GigabitEthernet0/1'],
  ['DC-SPINE2', 'FastEthernet0/1', 'DC-LEAF1', 'GigabitEthernet0/2'],
  ['DC-SPINE2', 'FastEthernet0/2', 'DC-LEAF2', 'GigabitEthernet0/2'],
  ['DC-SPINE2', 'FastEthernet0/3', 'DC-LEAF3', 'GigabitEthernet0/2'],
  ['DC-SPINE2', 'FastEthernet0/4', 'DC-LEAF4', 'GigabitEthernet0/2'],
];
