import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  UserRole
} from '../../types';
import type { 
  Claim, 
  ClaimHistory, 
  InternalComment
} from '../../types';
import { getStatusColor } from '../../utils/ui';
import ClaimDetailsTab from './components/ClaimDetailsTab';
import ClaimCommentsTab from './components/ClaimCommentsTab';
import ClaimHistoryTab from './components/ClaimHistoryTab';
import ClaimFeedbackTab from './components/ClaimFeedbackTab';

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
  
  const [activeTab, setActiveTab] = useState<'detalles' | 'comentarios' | 'historial' | 'retroalimentacion'>('detalles');
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentAttachments, setCommentAttachments] = useState<string[]>([]);
  
  // Configuración de paginación para comentarios
  const [currentCommentPage, setCurrentCommentPage] = useState(1);
  const commentsPerPage = 5;

  // Cálculo de índices para la paginación
  const indexOfLastComment = currentCommentPage * commentsPerPage;
  const indexOfFirstComment = indexOfLastComment - commentsPerPage;
  const currentComments = comments.slice(indexOfFirstComment, indexOfLastComment);
  const totalCommentPages = Math.ceil(comments.length / commentsPerPage);

  const handleCommentPageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalCommentPages) {
        setCurrentCommentPage(newPage);
    }
  };
  
  // Estado de la retroalimentación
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

      // Obtener comentarios internos solo si el usuario no es cliente
      if (!isClient) {
          promises.push(api.get(`/claims/${id}/comments`));
      }

      const responses = await Promise.all(promises);
      const claimRes = responses[0];
      const historyRes = responses[1];
      const commentsRes = !isClient ? responses[2] : { data: [] };

      // Verificar que los supervisores solo vean reclamos de su área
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
      console.error('Error al obtener detalles del reclamo:', err);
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
      console.error('Error al agregar comentario:', err);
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
      console.error('Error al enviar feedback:', err);
      alert('Error al enviar feedback');
    } finally {
      setSubmittingFeedback(false);
    }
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

      {/* Pestañas */}
      <div style={{ borderBottom: '1px solid #E5E7EB', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '2rem' }}>
          {['detalles', ...(isClient ? [] : ['comentarios']), 'historial', ...(isAgent ? [] : ['retroalimentacion'])].map((tab) => (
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
              {tab === 'detalles' ? 'Detalles' : tab === 'comentarios' ? 'Comentarios' : tab === 'historial' ? 'Historial' : 'Retroalimentación'}
            </button>
          ))}
        </div>
      </div>



    {/* Contenido */}
    <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', padding: '2rem' }}>
      
      {activeTab === 'detalles' && claim && <ClaimDetailsTab claim={claim} />}

      {activeTab === 'comentarios' && (
        <ClaimCommentsTab
          comments={comments}
          currentComments={currentComments}
          newComment={newComment}
          setNewComment={setNewComment}
          submittingComment={submittingComment}
          commentAttachments={commentAttachments}
          onUploadComplete={handleCommentUploadComplete}
          onRemoveAttachment={handleRemoveCommentAttachment}
          onSubmit={handleAddComment}
        />
      )}

        {activeTab === 'historial' && <ClaimHistoryTab history={history} />}

        {activeTab === 'retroalimentacion' && !isAgent && claim && (
          <ClaimFeedbackTab
            claim={claim}
            rating={rating}
            setRating={setRating}
            feedbackText={feedbackText}
            setFeedbackText={setFeedbackText}
            submittingFeedback={submittingFeedback}
            onSubmit={handleSubmitFeedback}
          />
        )}


      </div>
    </div>
  );
};

export default ClaimDetails;
