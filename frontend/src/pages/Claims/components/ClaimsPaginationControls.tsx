import React from 'react';

interface ClaimsPaginationControlsProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
}

const ClaimsPaginationControls: React.FC<ClaimsPaginationControlsProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderTop: '1px solid #E5E7EB' }}>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        style={{
          padding: '0.5rem 1rem',
          border: '1px solid #D1D5DB',
          borderRadius: '0.375rem',
          backgroundColor: currentPage === 1 ? '#F3F4F6' : 'white',
          color: currentPage === 1 ? '#9CA3AF' : '#374151',
          cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
        }}
      >
        Anterior
      </button>
      <span style={{ color: '#374151' }}>
        Página {currentPage} de {totalPages}
      </span>
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        style={{
          padding: '0.5rem 1rem',
          border: '1px solid #D1D5DB',
          borderRadius: '0.375rem',
          backgroundColor: currentPage === totalPages ? '#F3F4F6' : 'white',
          color: currentPage === totalPages ? '#9CA3AF' : '#374151',
          cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
        }}
      >
        Siguiente
      </button>
    </div>
  );
};

export default ClaimsPaginationControls;
