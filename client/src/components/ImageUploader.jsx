import { useRef, useState } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ImageUploader({ value, onChange, folder = 'tours', label = 'Featured Image' }) {
  const inputRef = useRef(null);
  const { notify } = useToast();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      notify('Image must be 4MB or smaller.', 'error');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);

    setUploading(true);
    try {
      const res = await api.upload('/admin/uploads', formData);
      onChange(res.url);
      notify('Image uploaded successfully.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="form-label fw-semibold small">{label}</label>
      <div className="d-flex gap-2 mb-2">
        <input
          type="url"
          className="form-control"
          placeholder="https://... or upload via Vercel Blob"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="d-none"
          onChange={handleFile}
        />
        <button
          type="button"
          className="btn btn-outline-secondary text-nowrap"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          <i className="bi bi-cloud-upload me-1" />
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </div>
      {value && (
        <div className="position-relative rounded overflow-hidden border" style={{ maxWidth: 260, aspectRatio: '16/10' }}>
          <img src={value} alt="Preview" className="w-100 h-100 object-fit-cover" />
          <button
            type="button"
            className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1"
            onClick={() => onChange('')}
            title="Clear image"
          >
            <i className="bi bi-x" />
          </button>
        </div>
      )}
    </div>
  );
}
