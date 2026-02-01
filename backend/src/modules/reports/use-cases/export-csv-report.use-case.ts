import { Injectable } from '@nestjs/common';
import { ClaimsRepository } from '../../claims/repositories/claims.repository';

@Injectable()
export class ExportCsvReportUseCase {
  constructor(private readonly claimsRepository: ClaimsRepository) {}

  async execute(): Promise<string> {
    const claims = await this.claimsRepository.findAll();
    if (!claims || claims.length === 0) {
      return '';
    }

    const headers = [
      'ID',
      'Título',
      'Descripción',
      'Estado',
      'Prioridad',
      'Criticidad',
      'Tipo',
      'Cliente',
      'Proyecto',
      'Área',
      'Asignado a',
      'Fecha de creación',
      'Fecha de resolución',
    ];

    const rows = claims.map((claim) => {
      const clientName = (claim.client as any)?.name || 'Desconocido';
      const projectName = (claim.project as any)?.name || 'Ninguno';
      const areaName = (claim.area as any)?.name || 'Sin área';
      const assignedToName = (claim.assignedTo as any)?.name || 'Sin asignar';

      return [
        claim._id.toString(),
        claim.title,
        claim.description.replace(/(\r\n|\n|\r)/gm, ' '),
        claim.status,
        claim.priority,
        claim.criticality,
        claim.type,
        clientName,
        projectName,
        areaName,
        assignedToName,
        claim.createdAt.toISOString(),
        claim.resolvedAt ? claim.resolvedAt.toISOString() : '',
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row
          .map((field) => {
            const stringField = String(field || '');
            return `"${stringField.replace(/"/g, '""')}"`;
          })
          .join(','),
      ),
    ].join('\n');

    return csvContent;
  }
}
