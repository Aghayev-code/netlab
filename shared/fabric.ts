/** Sizing of a two-tier leaf-spine fabric: every leaf has one uplink to every spine. */
export interface FabricInput { servers: number; dual: boolean; serverSpeed: number; leafPorts: number; uplinks: number; uplinkSpeed: number; spinePorts: number }
export function fabric(x: FabricInput) {
  let leaves = Math.ceil((x.servers * (x.dual ? 2 : 1)) / x.leafPorts); if (x.dual && leaves % 2) leaves++
  const ratio = (d: number) => (x.leafPorts * x.serverSpeed) / (d * x.uplinkSpeed)
  return { leaves, spines: x.uplinks, links: leaves * x.uplinks, ratio: ratio(x.uplinks), ratioDown: x.uplinks > 1 ? ratio(x.uplinks - 1) : Infinity, fits: leaves <= x.spinePorts, maxServers: Math.floor((x.spinePorts * x.leafPorts) / (x.dual ? 2 : 1)), spare: leaves * x.leafPorts - x.servers * (x.dual ? 2 : 1), paths: x.uplinks }
}
