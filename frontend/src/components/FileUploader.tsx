import React, { useState } from 'react';
import api from '../services/api';

interface FileUploaderProps {
  onUploadComplete: (fileData: { path: string; originalName: string; filename: string }) => void;
  label?: string;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onUploadComplete, label = 'Adjuntar archivo' }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/uploads', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      onUploadComplete({
          path: response.data.path,
          originalName: response.data.originalName,
          filename: response.data.filename
      });
      
      // Limpiar el input
      e.target.value = '';
    } catch (err) {
      console.error('Error al subir el archivo:', err);
      setError('Error al subir el archivo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ marginBottom: '1rem' }}>
      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
        {label}
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <input
          type="file"
          onChange={handleFileChange}
          disabled={uploading}
          style={{
            fontSize: '0.875rem',
            color: '#6B7280',
          }}
        />
        {uploading && <span style={{ color: '#3B82F6', fontSize: '0.875rem' }}>Subiendo...</span>}
      </div>
      {error && <p style={{ color: '#EF4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>{error}</p>}
    </div>
  );
};

export default FileUploader;
