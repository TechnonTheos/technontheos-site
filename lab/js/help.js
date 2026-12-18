// Short descriptions shown by "?".
export const HELP = Object.fromEntries(`
access-class|Filter connections using an access list
access-group|Apply an access list to packets
access-list|Add an access list entry
access-lists|Access lists
access|Access mode settings
active|LACP, always negotiating
add|Add VLANs to the current list
address|IP address or MAC address
address-table|MAC address table
all|All
allowed|VLANs allowed on the trunk
always|Advertise even without a default route
any|Any address
area|OSPF area ID
arp|ARP table
auto|Automatic
auto-cost|Work out OSPF cost from bandwidth
bandwidth|Set the bandwidth used for OSPF cost
banner|Define a login banner
binding|Addresses handed out
blockedports|Ports blocked by spanning tree
bpduguard|Shut the port if it hears a switch
brief|Short summary
broadcast|Broadcast network type
cdp|Cisco Discovery Protocol
channel-group|Join an EtherChannel
clear|Reset information
clock|Show the time
configure|Enter configuration mode
connected|Connected routes
console|Console line
copy|Copy a configuration
cost|Interface cost
counters|Counters
crypto|Encryption keys
database|OSPF database summary
dead-interval|Time before a silent neighbor is dropped
default|Set a command to its default
default-gateway|Gateway when routing is off
default-information|Control the default route
default-router|Gateway given to clients
deny|Reject matching packets
description|Text describing this interface
desirable|PAgP or DTP, actively negotiating
detail|More detail
dhcp|DHCP settings or information
disable|Leave privileged mode
dns-server|DNS server given to clients
do|Run an exec command from here
domain-lookup|Look names up in DNS
domain-name|Domain name
dot1Q|IEEE 802.1Q tagging
dot1q|IEEE 802.1Q tagging
duplex|Duplex setting
dynamic|Learned or negotiated
enable|Enter privileged mode
encapsulation|Set the VLAN tag
end|Return to privileged mode
eq|Match one port number
erase|Erase the saved configuration
established|Match replies in TCP sessions
etherchannel|EtherChannel information
except|All VLANs except these
excluded-address|Addresses DHCP must not hand out
exit|Leave this mode
extended|Extended access list
generate|Create new keys
helper-address|Forward DHCP requests to a server
hello-interval|Time between hello packets
host|One address
hostname|Set the device name
icmp|ICMP (ping)
in|Inbound
information|DHCP option 82
inside|Inside interface or address
interface|An interface
interfaces|Interface status and settings
ip|IP settings or information
ipv6|IPv6 settings or information
ntp|Network time
unicast-routing|Route IPv6 and advertise prefixes
link-local|Set the link-local address
eui-64|Make the interface ID from the MAC address
server|Server address
key|Key operations
line|Configure a console or VTY line
log|Accepted; matches are counted, not logged
logging|Log messages
login|Password checking on this line
mac|MAC address information
mac-address|Secure MAC address
maximum|Most MAC addresses allowed
maximum-paths|Number of equal-cost routes
mode|Set the mode
motd|Message shown at login
name|Name
name-server|DNS server for this device
nat|Address translation
native|Untagged (native) VLAN
neighbor|Neighbors
neighbors|Neighbors
network|Network to use
no|Remove or undo a command
nonegotiate|Turn DTP off
none|None
on|Channel without negotiation
ospf|OSPF
out|Outbound
outside|Outside interface or address
overload|Share one address between many (PAT)
passive|LACP, waits to be asked
passive-interface|Don't form neighbors on an interface
permit|Accept matching packets
ping|Test reachability
point-to-point|Point-to-point network type
pool|DHCP pool
port-channel|EtherChannel interface
port-security|Limit which devices can use this port
portfast|Skip the spanning tree wait for PCs
preempt|Take over when priority is higher
priority|Priority value
protocols|Routing protocol settings
range|A range
redistribute|Advertise routes from another source
reference-bandwidth|Bandwidth with a cost of 1, in Mb/s
relay|DHCP relay settings
reload|Restart the device
remark|Access list comment
remove|Remove VLANs from the current list
repeat|Number of pings
restrict|Drop and count
root|Root bridge
route|Static route or routing table
router|Configure routing
router-id|Set the OSPF router ID
routing|Turn IP routing on
rsa|RSA keys for SSH
running-config|Current configuration
secret|Password, stored as a hash
show|Show information
shutdown|Turn the interface off
snooping|DHCP snooping
source|Source address or interface
spanning-tree|Spanning tree
speed|Port speed
ssh|Secure Shell
standard|Standard access list
standby|HSRP
startup-config|Saved configuration
static|Static
statistics|Statistics
status|Status
sticky|Remember learned addresses in the config
summary|Summary
switchport|Switch port settings
tcp|TCP
telnet|Telnet (not encrypted)
terminal|Configure from the terminal
traceroute|Show the path to a destination
translations|Active translations
transport|Allowed connection types
trunk|Trunk settings
trust|Accept DHCP server messages on this port
udp|UDP
username|Create a local user
version|Version
violation|What to do about an extra device
vlan|VLAN
voice|Voice VLAN
vty|Remote access lines
write|Save the configuration
`.trim().split('\n').map(l => l.split('|')));
