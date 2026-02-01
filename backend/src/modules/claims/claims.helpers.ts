// Helper puro: enmascara áreas internas mostrando el área padre si existe
import { Claim } from './entities/claim.entity';

export function maskInternalArea(claim: Claim): Claim {
  const area: any = (claim as any).area;
  if (area && area.isInternal) {
    if (area.parentArea) {
      (claim as any).area = area.parentArea;
    }
  }
  return claim;
}
