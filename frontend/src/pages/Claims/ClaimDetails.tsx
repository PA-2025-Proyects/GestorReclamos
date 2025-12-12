import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  ClaimStatus, 
  ClaimPriority, 
  ClaimCriticality,
  HistoryAction,
  UserRole
} from '../../types';
import type { 
  Claim, 
  ClaimHistory, 
  InternalComment
} from '../../types';
import FileUploader from '../../components/FileUploader';

const ClaimDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isClient = user?.role === UserRole.CLIENT;
  const isSupervisor = user?.role === UserRole.SUPERVISOR;
  const isAgent = user?.role === UserRole.AGENT;

  const [claim, setClaim] = useState<Claim | null>(null);
  const [history, setHistory] = useState<ClaimHistory[]>([]);
  const [comments, setComments] = useState<InternalComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState<'overview' | 'comments' | 'history' | 'feedback'>('overview');
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentAttachments, setCommentAttachments] = useState<string[]>([]);
  
  // Pagination State for Comments
  const [currentCommentPage, setCurrentCommentPage] = useState(1);
  const commentsPerPage = 5;

  // Calculate pagination
  const indexOfLastComment = currentCommentPage * commentsPerPage;
  const indexOfFirstComment = indexOfLastComment - commentsPerPage;
  const currentComments = comments.slice(indexOfFirstComment, indexOfLastComment);
  const totalCommentPages = Math.ceil(comments.length / commentsPerPage);

  const handleCommentPageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalCommentPages) {
        setCurrentCommentPage(newPage);
    }
  };
  
  // Feedback State
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const promises = [
        api.get(`/claims/${id}`),
        api.get(`/claims/${id}/history`)
      ];

      // Only fetch internal comments if not client
      if (!isClient) {
          promises.push(api.get(`/claims/${id}/comments`));
      }

      const responses = await Promise.all(promises);
      const claimRes = responses[0];
      const historyRes = responses[1];
      const commentsRes = !isClient ? responses[2] : { data: [] };

      // Supervisor Area Check: If supervisor, ensure claim is in their area
      if (isSupervisor && claimRes.data.area) {
           const claimAreaId = claimRes.data.area._id || claimRes.data.area;
           const userAreaId = (user?.area as any)?._id || user?.area;
           
           if (claimAreaId.toString() !== userAreaId?.toString()) {
               setError('No tienes permiso para ver este reclamo (Área diferente).');
               setLoading(false);
               return;
           }
      }

      setClaim(claimRes.data);
      setHistory(historyRes.data);
      setComments(commentsRes.data);
    } catch (err) {
      console.error('Error fetching claim details:', err);
      setError('Error al cargar los detalles del reclamo.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() && commentAttachments.length === 0) return;

    setSubmittingComment(true);
    try {
      const response = await api.post(`/claims/${id}/comments`, {
        message: newComment,
        attachments: commentAttachments
      });
      setComments([...comments, response.data]);
      setNewComment('');
      setCommentAttachments([]);
    } catch (err) {
      console.error('Error adding comment:', err);
      alert('Error al agregar comentario');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleCommentUploadComplete = (fileData: { path: string; originalName: string }) => {
    setCommentAttachments(prev => [...prev, fileData.path]);
  };

  const handleRemoveCommentAttachment = (index: number) => {
    setCommentAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setSubmittingFeedback(true);
    try {
      await api.post(`/claims/${id}/feedback`, {
        feedback: feedbackText,
        rating: Number(rating)
      });
      
      if (claim) {
          setClaim({ ...claim, feedback: feedbackText, feedbackRating: Number(rating) });
      }
      alert('Feedback enviado correctamente');
    } catch (err) {
      console.error('Error submitting feedback:', err);
      alert('Error al enviar feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const getStatusColor = (status: ClaimStatus) => {
    switch (status) {
      case ClaimStatus.PENDING: return '#3B82F6';
      case ClaimStatus.IN_PROCESS: return '#F59E0B';
      case ClaimStatus.RESOLVED: return '#10B981';
      default: return '#6B7280';
    }
  };

  const getPriorityColor = (priority: ClaimPriority) => {
    switch (priority) {
      case ClaimPriority.CRITICAL: return '#EF4444';
      case ClaimPriority.HIGH: return '#F97316';
      case ClaimPriority.MEDIUM: return '#F59E0B';
      case ClaimPriority.LOW: return '#10B981';
      default: return '#6B7280';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('es-ES');
  };

  if (loading) return <div className="p-8">Cargando detalles...</div>;
  if (!claim) return <div className="p-8 text-red-500">{error || 'Reclamo no encontrado'}</div>;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>
              {claim.title}
            </h1>
            <span style={{ 
              backgroundColor: getStatusColor(claim.status), 
              color: 'white', 
              padding: '0.25rem 0.75rem', 
              borderRadius: '9999px', 
              fontSize: '0.875rem', 
              fontWeight: '500' 
            }}>
              {claim.status}
            </span>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
           {!isClient && (
           <button 
            onClick={() => navigate(`/claims/edit/${claim._id}`)}
            style={{ 
              backgroundColor: '#2563EB', 
              color: 'white', 
              padding: '0.5rem 1rem', 
              borderRadius: '0.375rem', 
              border: 'none', 
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            Editar
          </button>
          )}
          <button 
            onClick={() => navigate('/claims')}
            style={{ 
              backgroundColor: '#E5E7EB', 
              color: '#374151', 
              padding: '0.5rem 1rem', 
              borderRadius: '0.375rem', 
              border: 'none', 
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            Volver
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: '1px solid #E5E7EB', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '2rem' }}>
          {['overview', ...(isClient ? [] : ['comments']), 'history', ...(isAgent ? [] : ['feedback'])].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              style={{
                padding: '0.75rem 0',
                borderBottom: activeTab === tab ? '2px solid #2563EB' : 'none',
                color: activeTab === tab ? '#2563EB' : '#6B7280',
                fontWeight: activeTab === tab ? '600' : '500',
                background: 'none',
                border: 'none',
                borderBottomWidth: activeTab === tab ? '2px' : '0',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {tab === 'overview' ? 'Detalles' : tab === 'comments' ? 'Comentarios' : tab === 'history' ? 'Historial' : 'Feedback'}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', padding: '2rem' }}>
        
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Información General</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Descripción</label>
                  <p style={{ color: '#111827', whiteSpace: 'pre-wrap' }}>{claim.description}</p>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Tipo</label>
                  <p style={{ color: '#111827' }}>{claim.type}</p>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Prioridad</label>
                  <span style={{ color: getPriorityColor(claim.priority), fontWeight: '500' }}>{claim.priority}</span>
                </div>
                 {!isClient && (
                 <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Criticidad</label>
                  <p style={{ color: '#111827' }}>{claim.criticality}</p>
                </div>
                )}
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Asignación y Relaciones</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Cliente</label>
                  {claim.client ? (
                    <div style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#111827' }}>
                        <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>{claim.client.name}</div>
                        <div style={{ marginBottom: '0.25rem' }}>Email: {claim.client.email}</div>
                        <div>Telefono: {claim.client.phone || 'N/A'}</div>
                    </div>
                  ) : (
                    <p style={{ color: '#111827', fontWeight: '500' }}>N/A</p>
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Proyecto</label>
                  <p style={{ color: '#111827' }}>{claim.project?.name || 'N/A'}</p>
                </div>
                {!isClient && (
                <>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Asignado a</label>
                  <p style={{ color: '#111827' }}>{claim.assignedTo?.name || 'Sin asignar'}</p>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Área</label>
                  <p style={{ color: '#111827' }}>{claim.area?.name || 'N/A'}</p>
                </div>
                </>
                )}
                 <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Fecha Creación</label>
                  <p style={{ color: '#111827' }}>{formatDate(claim.createdAt)}</p>
                </div>
                {claim.attachments && claim.attachments.length > 0 && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', color: '#6B7280' }}>Adjuntos</label>
                    <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
                      {claim.attachments.map((path, idx) => (
                        <li key={idx} style={{ marginBottom: '0.25rem' }}>
                          <a href={`http://localhost:3000${path}`} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', textDecoration: 'underline' }}>
                            {path.split('/').pop()}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* COMMENTS TAB */}
        {activeTab === 'comments' && (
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
                           <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                              {comment.attachments.map((path, i) => (
                                <a key={i} href={`http://localhost:3000${path}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.875rem', color: '#2563EB', textDecoration: 'underline' }}>
                                  {path.split('/').pop()}
                                </a>
                              ))}
                           </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Comment Pagination Controls */}
                  {totalCommentPages > 1 && (
                      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
                          <button
                              onClick={() => handleCommentPageChange(currentCommentPage - 1)}
                              disabled={currentCommentPage === 1}
                              style={{
                                  padding: '0.25rem 0.75rem',
                                  border: '1px solid #D1D5DB',
                                  borderRadius: '0.375rem',
                                  backgroundColor: currentCommentPage === 1 ? '#F3F4F6' : 'white',
                                  color: currentCommentPage === 1 ? '#9CA3AF' : '#374151',
                                  cursor: currentCommentPage === 1 ? 'not-allowed' : 'pointer'
                              }}
                          >
                              Anterior
                          </button>
                          <span style={{ fontSize: '0.875rem', color: '#6B7280' }}>
                              Página {currentCommentPage} de {totalCommentPages}
                          </span>
                          <button
                              onClick={() => handleCommentPageChange(currentCommentPage + 1)}
                              disabled={currentCommentPage === totalCommentPages}
                              style={{
                                  padding: '0.25rem 0.75rem',
                                  border: '1px solid #D1D5DB',
                                  borderRadius: '0.375rem',
                                  backgroundColor: currentCommentPage === totalCommentPages ? '#F3F4F6' : 'white',
                                  color: currentCommentPage === totalCommentPages ? '#9CA3AF' : '#374151',
                                  cursor: currentCommentPage === totalCommentPages ? 'not-allowed' : 'pointer'
                              }}
                          >
                              Siguiente
                          </button>
                      </div>
                  )}
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '1.5rem' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem', color: '#374151' }}>Agregar Comentario</h4>
              <form onSubmit={handleAddComment}>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Escribe un comentario interno..."
                  rows={3}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    borderRadius: '0.375rem', 
                    border: '1px solid #D1D5DB', 
                    marginBottom: '1rem',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                  required
                />

                <div style={{ marginBottom: '1rem' }}>
                    <FileUploader onUploadComplete={handleCommentUploadComplete} label="Adjuntar archivo al comentario" />
                    {commentAttachments.length > 0 && (
                        <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
                            {commentAttachments.map((path, index) => (
                                <li key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                                    <span style={{ color: '#4B5563' }}>{path.split('/').pop()}</span>
                                    <button 
                                        type="button" 
                                        onClick={() => handleRemoveCommentAttachment(index)}
                                        style={{ color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', textDecoration: 'underline' }}
                                    >
                                        Eliminar
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <button
                  type="submit"
                  disabled={submittingComment}
                  style={{ 
                    backgroundColor: '#2563EB', 
                    color: 'white', 
                    padding: '0.5rem 1.5rem', 
                    borderRadius: '0.375rem', 
                    border: 'none', 
                    cursor: submittingComment ? 'not-allowed' : 'pointer',
                    fontWeight: '500',
                    opacity: submittingComment ? 0.7 : 1
                  }}
                >
                  {submittingComment ? 'Enviando...' : 'Enviar Comentario'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Historial de Cambios</h3>
            {history.length === 0 ? (
               <p style={{ color: '#6B7280', fontStyle: 'italic' }}>No hay historial disponible.</p>
            ) : (
              <div style={{ position: 'relative', borderLeft: '2px solid #E5E7EB', marginLeft: '1rem', paddingLeft: '1.5rem' }}>
                {history.map((item) => (
                  <div key={item._id} style={{ marginBottom: '2rem', position: 'relative' }}>
                    <div style={{ 
                      position: 'absolute', 
                      left: '-2.1rem', 
                      top: '0.25rem', 
                      width: '1rem', 
                      height: '1rem', 
                      borderRadius: '50%', 
                      backgroundColor: '#9CA3AF',
                      border: '2px solid white'
                    }} />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.875rem', color: '#9CA3AF', marginBottom: '0.25rem' }}>
                        {formatDate(item.createdAt)}
                      </span>
                      <span style={{ fontWeight: '600', color: '#374151' }}>
                        {item.action}
                      </span>
                      <p style={{ color: '#4B5563', fontSize: '0.95rem' }}>
                        {item.description}
                      </p>
                      <span style={{ fontSize: '0.875rem', color: '#6B7280', marginTop: '0.25rem' }}>
                        Por: {item.performedBy?.name || 'Sistema'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FEEDBACK TAB */}
        {activeTab === 'feedback' && !isAgent && (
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
                 <form onSubmit={handleSubmitFeedback}>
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
                                  transition: 'color 0.2s'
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
                        opacity: submittingFeedback ? 0.7 : 1
                      }}
                    >
                      {submittingFeedback ? 'Enviando...' : 'Enviar Feedback'}
                    </button>
                 </form>
              </div>
            )}
          </div>
        )}


      </div>
    </div>
  );
};

export default ClaimDetails;
