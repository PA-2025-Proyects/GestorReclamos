import React from 'react';
import type { InternalComment } from '../../../types';
import { formatDate } from '../../../utils/ui';
import FileUploader from '../../../components/FileUploader';

interface Props {
  comments: InternalComment[];
  currentComments: InternalComment[];
  newComment: string;
  setNewComment: (v: string) => void;
  submittingComment: boolean;
  commentAttachments: string[];
  onUploadComplete: (fileData: { path: string; originalName: string }) => void;
  onRemoveAttachment: (index: number) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const ClaimCommentsTab: React.FC<Props> = ({
  comments,
  currentComments,
  newComment,
  setNewComment,
  submittingComment,
  commentAttachments,
  onUploadComplete,
  onRemoveAttachment,
  onSubmit,
}) => {
  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Comentarios Internos</h3>
        {comments.length === 0 ? (
          <p style={{ color: '#6B7280', fontStyle: 'italic' }}>No hay comentarios aún.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {currentComments.map((comment) => (
              <div key={comment._id} style={{ backgroundColor: '#F9FAFB', padding: '1rem', borderRadius: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: '600', color: '#374151' }}>{comment.user?.name || 'Usuario'}</span>
                  <span style={{ fontSize: '0.875rem', color: '#9CA3AF' }}>{formatDate(comment.createdAt)}</span>
                </div>
                <p style={{ color: '#4B5563', whiteSpace: 'pre-wrap' }}>{comment.message}</p>
                {comment.attachments && comment.attachments.length > 0 && (
                  <div style={{ marginTop: '0.5rem', borderTop: '1px solid #E5E7EB', paddingTop: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: '#6B7280', display: 'block', marginBottom: '0.25rem' }}>Adjuntos:</span>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      {comment.attachments.map((path, i) => {
                        const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(path);
                        const fileName = path.split('/').pop();
                        const fileUrl = `http://localhost:3000${path}`;
                        return (
                          <a
                            key={i}
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              textDecoration: 'none',
                              maxWidth: '120px',
                            }}
                          >
                            {isImage ? (
                              <img
                                src={fileUrl}
                                alt={fileName}
                                style={{
                                  width: '100px',
                                  height: '100px',
                                  objectFit: 'cover',
                                  borderRadius: '0.5rem',
                                  border: '1px solid #E5E7EB',
                                  marginBottom: '0.25rem',
                                  transition: 'transform 0.2s',
                                }}
                                onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                                onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                              />
                            ) : (
                              <div
                                style={{
                                  width: '100px',
                                  height: '100px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  backgroundColor: '#F3F4F6',
                                  borderRadius: '0.5rem',
                                  border: '1px solid #E5E7EB',
                                  marginBottom: '0.25rem',
                                  color: '#9CA3AF',
                                  fontSize: '2.5rem',
                                }}
                              >
                                📄
                              </div>
                            )}
                            <span
                              style={{
                                fontSize: '0.75rem',
                                color: '#2563EB',
                                textDecoration: 'underline',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                width: '100%',
                                textAlign: 'center',
                              }}
                              title={fileName}
                            >
                              {fileName}
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: '2rem', borderTop: '1px solid #E5E7EB', paddingTop: '2rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Agregar Comentario</h3>
          <form onSubmit={onSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Escribe un comentario interno..."
                rows={3}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '0.375rem', border: '1px solid #D1D5DB', outline: 'none' }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.5rem' }}>Adjuntos (Opcional)</label>
              <FileUploader onUploadComplete={onUploadComplete} />
              {commentAttachments.length > 0 && (
                <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
                  {commentAttachments.map((path, index) => (
                    <li key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                      <span style={{ color: '#4B5563' }}>{path.split('/').pop()}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveAttachment(index)}
                        style={{ color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', textDecoration: 'underline' }}
                      >
                        Quitar
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="submit"
              disabled={submittingComment || (!newComment.trim() && commentAttachments.length === 0)}
              style={{
                backgroundColor: '#2563EB',
                color: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '0.375rem',
                border: 'none',
                cursor: submittingComment || (!newComment.trim() && commentAttachments.length === 0) ? 'not-allowed' : 'pointer',
                opacity: submittingComment || (!newComment.trim() && commentAttachments.length === 0) ? 0.7 : 1,
                fontWeight: '500',
              }}
            >
              {submittingComment ? 'Enviando...' : 'Agregar Comentario'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ClaimCommentsTab;
