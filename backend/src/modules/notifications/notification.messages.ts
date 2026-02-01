export function buildAreaChangeEmail(
  claimId: string,
  oldArea: string,
  newArea: string,
) {
  const subject = `Reclamo transferido a tu área: ${newArea}`;
  const message = `El reclamo #${claimId} ha sido transferido del área ${oldArea} al área ${newArea}.`;
  return { subject, message };
}

export function buildAssigneeEmail(claimId: string, assigneeName: string) {
  const subject = `Se te ha asignado el reclamo ${claimId}`;
  const message = `Hola ${assigneeName}, ahora eres responsable del reclamo ${claimId}.`;
  return { subject, message };
}
