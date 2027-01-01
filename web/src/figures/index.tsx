import type { ComponentType } from 'react'
import type { Fig } from '../../../shared/api.ts'
import { Delivery, Encapsulation, Header, Osi, Packets, Topologies } from './models.tsx'
import { Fabric, FlowTable, Qos } from './advanced.tsx'
import { ByteMap, Cwnd, Sliding } from './tcp.tsx'
import { CaptureFig, Counter, ImportFig, Load } from './monitoring.tsx'
import { Flow, Seq, TerminalFig } from './network.tsx'
import { CorridorWalk, EapCheck, FloorPlan, FourAddresses, FrameTime, LoraAir, SixGigahertz, Spectrum } from './air.tsx'
import { Airtime, Channels, Drill, Ipv6, LinkBudget, RuleChecker, Wildcard, ZoneEditor } from './extra.tsx'
import { Bits, Signal, Split, Subnet, Transfer, Vlsm } from './numbers.tsx'
import { Visualizer } from './visualizer.tsx'
import { BestPath, DrElection, Mtree, OutageFig, Rip, Rpki, Spf } from './routing.tsx'
import { AccessFig, Alarms, CertCheckFig, CryptoFig, Flood, PortScan, TunnelMtu, VulnRank, ZoneMap } from './security.tsx'
import { FrameWire, PoeBudget, PoeLoss, PortReadings, SnoopTree } from './eth.tsx'
import { ConfigLife, Fragments, HostView, PlanMap } from './host.tsx'
import { NatPunch, NatSides } from './nat.tsx'
import { LeaseLine, LogBeside, RelayPath } from './dhcp.tsx'
import { PortModes, TagJourney, TrunkMatrix } from './vlans.tsx'
import { BlockRuler, PlanFault, WrongAnswer } from './blocks.tsx'
import { Evidence, ThreeWays } from './layers.tsx'
import { CablePins, CliModes, FramePath, StateTable } from './boxes.tsx'
import { RfcCard, SafeLab, UnitCheck, WhoDecides } from './start.tsx'
import { HostDrops, LatencyMix, ProbePoints, SloBudget, ThreeSlow, WatchGap } from './watching.tsx'
import { CaseFile, IncidentLine, MtrTwo, NormalBand, PingPattern, RingBuffer } from './cases.tsx'
import { GuardChain, LacpPair, LagHash, MacLearn, MstRegion, StpMap } from './switching.tsx'
import { Eyeballs, Lifetimes, RaFlags, SrcSelect } from './six.tsx'
import { Availability, CloudPath, KubePath, RestApi } from './advanced2.tsx'
import { BothEnds, FloatRoute, GateShare, LongestMatch, VrfBox, WalkFill } from './paths.tsx'
import { ChainBuild, HttpRounds, KerberosVisit, PoolCheck, RadiusExchange, SshPaths } from './services.tsx'
import { BigAnswer, DelegationWalk, DnsMessage, SerialCheck, TrustChain } from './dns.tsx'
import { Inline } from '../ui/Markdown.tsx'

/** Names used by `::figure` lines and `@practice` headers in the content files. */
export const FIGURES: Record<string, { title: string; C: ComponentType<{ opts: Record<string, string> }>; sim?: boolean }> = {
  visualizer: { title: 'Network visualiser', C: Visualizer },
  flow: { title: 'Packet flow', C: Flow, sim: true }, terminal: { title: 'Terminal', C: TerminalFig, sim: true }, seq: { title: 'Protocol sequence', C: Seq }, capture: { title: 'Packet analysis', C: CaptureFig }, import: { title: 'Capture file analyser', C: ImportFig }, qos: { title: 'Queue simulator', C: Qos, sim: true }, fabric: { title: 'Fabric calculator', C: Fabric }, flowtable: { title: 'Flow table editor', C: FlowTable, sim: true }, load: { title: 'Averages and bursts', C: Load }, counter: { title: 'Counter calculator', C: Counter },
  spf: { title: 'Map and shortest paths', C: Spf, sim: true }, rip: { title: 'RIP round by round', C: Rip, sim: true }, dr: { title: 'Designated router', C: DrElection, sim: true }, bestpath: { title: 'BGP path selection', C: BestPath, sim: true }, rpki: { title: 'Origin validation', C: Rpki }, outage: { title: 'Length of an interruption', C: OutageFig }, mtree: { title: 'Multicast trees', C: Mtree, sim: true },
  portscan: { title: 'Port scan from three places', C: PortScan, sim: true }, flood: { title: 'Overload', C: Flood, sim: true }, zonemap: { title: 'Zone matrix', C: ZoneMap, sim: true }, certcheck: { title: 'Certificate check', C: CertCheckFig, sim: true }, crypto: { title: 'Hash and key exchange', C: CryptoFig }, tunnel: { title: 'Packet size in the tunnel', C: TunnelMtu }, alarms: { title: 'Genuine and false alarms', C: Alarms }, vulnrank: { title: 'What is patched first?', C: VulnRank, sim: true }, access: { title: 'Decision for one access', C: AccessFig, sim: true },
  stpmap: { title: 'A tree that recalculates', C: StpMap }, maclearn: { title: 'A switch learns', C: MacLearn }, laghash: { title: 'Which cable of the bundle?', C: LagHash }, lacppair: { title: 'Do both ends agree?', C: LacpPair }, mstregion: { title: 'One region or several?', C: MstRegion }, guardchain: { title: 'The protection chain of an access switch', C: GuardChain, sim: true },
  natsides: { title: 'NAT seen from both sides', C: NatSides }, natpunch: { title: 'Two people behind NAT', C: NatPunch },
  leaseline: { title: 'A lease as a line', C: LeaseLine }, relaypath: { title: 'DHCP through the relay', C: RelayPath }, logbeside: { title: 'Log and capture side by side', C: LogBeside },
  portmodes: { title: 'Port modes at both ends', C: PortModes }, tagjourney: { title: 'The tag on its way', C: TagJourney }, trunkmatrix: { title: 'VLANs on a chain of trunks', C: TrunkMatrix },
  blockruler: { title: 'Block ruler', C: BlockRuler }, wronganswer: { title: 'What went wrong?', C: WrongAnswer }, planfault: { title: 'One line is wrong', C: PlanFault },
  threeways: { title: 'One fault, three searches', C: ThreeWays }, evidence: { title: 'Same symptom, eight causes', C: Evidence },
  statetable: { title: 'A firewall takes notes', C: StateTable }, framepath: { title: 'A frame inside the device', C: FramePath }, cablepins: { title: 'Eight wires, five cables', C: CablePins }, climodes: { title: 'Where am I in the command line?', C: CliModes },
  whodecides: { title: 'Who decides this?', C: WhoDecides }, rfccard: { title: 'Does this document still count?', C: RfcCard }, safelab: { title: 'Where may I try this?', C: SafeLab }, unitcheck: { title: 'One download, three numbers', C: UnitCheck },
  latencymix: { title: 'Nobody waits for the average', C: LatencyMix }, watchgap: { title: 'Between two tests', C: WatchGap }, slobudget: { title: 'How much failure is allowed?', C: SloBudget }, probepoints: { title: 'Which test notices it?', C: ProbePoints }, threeslow: { title: 'Three slow transfers', C: ThreeSlow }, hostdrops: { title: 'Lost inside the server', C: HostDrops },
  casefile: { title: 'Close the branches', C: CaseFile }, incidentline: { title: 'One line from five sources', C: IncidentLine }, pingpattern: { title: 'Four pings or five hundred?', C: PingPattern }, mtrtwo: { title: 'The same path, measured from both ends', C: MtrTwo }, normalband: { title: 'What is normal at this hour?', C: NormalBand }, ringbuffer: { title: 'A recording that waits for the fault', C: RingBuffer },
  frametime: { title: 'What one frame costs', C: FrameTime }, fouraddr: { title: 'Three addresses on the air', C: FourAddresses }, corridorwalk: { title: 'A phone walks along the corridor', C: CorridorWalk }, sixband: { title: 'Room in the 6 GHz band', C: SixGigahertz }, eapcheck: { title: 'Whom does the laptop trust?', C: EapCheck }, spectrum: { title: 'What the scanner does not see', C: Spectrum }, floorplan: { title: 'Five in the corridor or ten in the rooms?', C: FloorPlan }, loraair: { title: 'How often may a sensor speak?', C: LoraAir },
  krbvisit: { title: 'Three steps to a file share', C: KerberosVisit }, radiusx: { title: 'A switch asks the RADIUS server', C: RadiusExchange }, chainbuild: { title: 'Who signed this certificate?', C: ChainBuild }, poolcheck: { title: 'A sick server in the pool', C: PoolCheck }, sshpaths: { title: 'Four ways through a jump host', C: SshPaths }, httprounds: { title: 'Waiting for forty files', C: HttpRounds },
  dnsmsg: { title: 'A DNS message, byte by byte', C: DnsMessage }, digtree: { title: 'Down the delegated tree', C: DelegationWalk }, trustchain: { title: 'The chain of trust', C: TrustChain }, bigdns: { title: 'When the answer is too large', C: BigAnswer }, serialcheck: { title: 'Which serial number is newer?', C: SerialCheck },
  lpmview: { title: 'Bit by bit: the longest match', C: LongestMatch }, walkfill: { title: 'Fill in the packet', C: WalkFill, sim: true }, gateshare: { title: 'Two routers, one gateway', C: GateShare }, vrfbox: { title: 'Two customers on one router', C: VrfBox }, floatroute: { title: 'A route in reserve', C: FloatRoute }, bothends: { title: 'Ask every router twice', C: BothEnds, sim: true },
  hostview: { title: 'The decision of a host', C: HostView, sim: true }, configlife: { title: 'Active now or stored?', C: ConfigLife, sim: true }, planmap: { title: 'Address plan as a map', C: PlanMap }, fragments: { title: 'Dividing a packet', C: Fragments },
  framewire: { title: 'A frame on the wire', C: FrameWire }, poebudget: { title: 'PoE budget', C: PoeBudget }, poeloss: { title: 'Power lost in the cable', C: PoeLoss }, snooptree: { title: 'Multicast at a switch', C: SnoopTree, sim: true }, readings: { title: 'Two readings of a port', C: PortReadings },
  raflags: { title: 'Flags in a router advertisement', C: RaFlags }, srcselect: { title: 'Which source address?', C: SrcSelect }, eyeballs: { title: 'Race between IPv6 and IPv4', C: Eyeballs, sim: true }, lifetimes: { title: 'Life of an IPv6 address', C: Lifetimes },
  cloudpath: { title: 'Path to a cloud instance', C: CloudPath, sim: true }, restapi: { title: 'REST interface of a switch', C: RestApi, sim: true }, kubepath: { title: 'Path to a Kubernetes service', C: KubePath, sim: true }, availability: { title: 'Availability of a chain', C: Availability },
  sliding: { title: 'Sliding window', C: Sliding, sim: true }, cwnd: { title: 'Congestion window', C: Cwnd, sim: true }, bytes: { title: 'Byte explorer', C: ByteMap },
  subnet: { title: 'Subnet visualiser', C: Subnet }, bits: { title: 'Binary switchboard', C: Bits }, transfer: { title: 'Transfer time calculator', C: Transfer }, signal: { title: 'Signals', C: Signal },
  split: { title: 'Subnet division', C: Split }, vlsm: { title: 'VLSM planner', C: Vlsm }, drill: { title: 'Subnetting drill', C: Drill }, ipv6: { title: 'IPv6 explorer', C: Ipv6 }, wildcard: { title: 'Wildcard matcher', C: Wildcard }, zone: { title: 'DNS zone editor', C: ZoneEditor }, rules: { title: 'Rule set checker', C: RuleChecker }, link: { title: 'Link budget calculator', C: LinkBudget }, airtime: { title: 'Airtime calculator', C: Airtime }, channels: { title: 'Wi-Fi channels', C: Channels },
  osi: { title: 'Layer explorer', C: Osi }, encapsulation: { title: 'Encapsulation', C: Encapsulation }, header: { title: 'Header explorer', C: Header },
  topologies: { title: 'Topologies', C: Topologies }, packets: { title: 'Packet switching', C: Packets }, delivery: { title: 'Delivery modes', C: Delivery },
}
export function Figure({ fig }: { fig: Fig }) {
  const f = FIGURES[fig.name]
  if (!f) return null
  return <figure className="figure"><div className="figure-head"><b>{f.title}</b>{f.sim && <span title="Behaviour is computed by NETLAB’s own teaching model, not by real device software.">Simulation</span>}</div><f.C opts={fig.opts} />{fig.caption && <figcaption><Inline text={fig.caption} /></figcaption>}</figure>
}
