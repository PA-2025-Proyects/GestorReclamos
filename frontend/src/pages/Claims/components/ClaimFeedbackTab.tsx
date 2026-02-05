import React from 'react';
import type { Claim } from '../../../types';

interface Props {
  claim: Claim;
  rating: number;
  setRating: (n: number) => void;
  feedbackText: string;
  setFeedbackText: (v: string) => void;
  submittingFeedback: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

const ClaimFeedbackTab: React.FC<Props> = ({
  claim,
  rating,
  setRating,
  feedbackText,
  setFeedbackText,
  submittingFeedback,
  onSubmit,
}) => {
  return (
    <div>
      <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Feedback del Cliente</h3>
      {claim.feedback ? (
        <div style={{ backgroundColor: '#F0FDFA', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #CCFBF1' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontWeight: '600', marginRight: '0.5rem', color: '#115E59' }}>Calificación:</span>
            <div style={{ display: 'flex' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <span key={star} style={{ color: star <= (claim.feedbackRating || 0) ? '#F59E0B' : '#D1D5DB', fontSize: '1.5rem' }}>★</span>
              ))}
            </div>
          </div>
          <div>
            <span style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#115E59' }}>Comentario:</span>
            <p style={{ color: '#134E4A' }}>{claim.feedback}</p>
          </div>
        </div>
      ) : (
        <div style={{ maxWidth: '600px' }}>
          <p style={{ color: '#6B7280', marginBottom: '1.5rem' }}>
            Este reclamo aún no tiene feedback registrado. Si eres el cliente, puedes dejar tu opinión a continuación.
          </p>
          <form onSubmit={onSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Calificación (1-5)</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '2rem',
                      color: star <= rating ? '#F59E0B' : '#D1D5DB',
                      transition: 'color 0.2s',
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Comentario</label>
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Cuéntanos tu experiencia..."
                rows={4}
                required
                style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none' }}
              />
            </div>

            <button
              type="submit"
              disabled={submittingFeedback}
              style={{
                backgroundColor: '#10B981',
                color: 'white',
                padding: '0.75rem 1.5rem',
                borderRadius: '0.375rem',
                border: 'none',
                cursor: submittingFeedback ? 'not-allowed' : 'pointer',
                fontWeight: '600',
                width: '100%',
                opacity: submittingFeedback ? 0.7 : 1,
              }}
            >
              {submittingFeedback ? 'Enviando...' : 'Enviar Feedback'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ClaimFeedbackTab;
