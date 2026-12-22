import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { LoadingState, SeoHead } from '../../components/UiStates';

export default function AdminContentPage() {
  const { notify } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'faqs';
  const [tab, setTab] = useState(initialTab);

  const [faqs, setFaqs] = useState([]);
  const [posts, setPosts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const switchTab = (next) => {
    setTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [f, b, m] = await Promise.all([
        api.get('/admin/faqs'),
        api.get('/admin/blog'),
        api.get('/admin/messages'),
      ]);
      setFaqs(f.faqs || []);
      setPosts(b.posts || []);
      setMessages(m.messages || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const markRead = async (id) => {
    await api.patch(`/admin/messages/${id}/read`, {});
    loadAll();
  };

  return (
    <div>
      <SeoHead title="Content & Inquiries | Sawahel Masr Admin" />
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <h1 className="h3 mb-0">Content, Blog, FAQs & Inquiries</h1>
        {tab === 'faqs' && (
          <Link to="/admin/content/faqs/new" className="btn-sm-primary py-2 px-3">
            <i className="bi bi-plus-lg" /> Add FAQ
          </Link>
        )}
        {tab === 'blog' && (
          <Link to="/admin/content/blog/new" className="btn-sm-primary py-2 px-3">
            <i className="bi bi-plus-lg" /> New Article
          </Link>
        )}
      </div>

      <ul className="nav nav-pills mb-4 gap-2">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'faqs' ? 'active bg-dark' : 'text-dark bg-white border'}`}
            onClick={() => switchTab('faqs')}
          >
            FAQs ({faqs.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'blog' ? 'active bg-dark' : 'text-dark bg-white border'}`}
            onClick={() => switchTab('blog')}
          >
            Blog Posts ({posts.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'messages' ? 'active bg-dark' : 'text-dark bg-white border'}`}
            onClick={() => switchTab('messages')}
          >
            Inquiries & Messages ({messages.filter((m) => !m.isRead).length} unread)
          </button>
        </li>
      </ul>

      {loading && <LoadingState />}

      {!loading && tab === 'faqs' && (
        <div className="sm-admin-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr>
                  <th>Question</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {faqs.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <div className="fw-semibold">{f.questionEn}</div>
                      <div className="text-muted">{f.questionAr}</div>
                    </td>
                    <td>{f.categoryEn}</td>
                    <td>{f.isActive ? <span className="badge text-bg-success">Active</span> : <span className="badge text-bg-secondary">Hidden</span>}</td>
                    <td className="text-end text-nowrap">
                      <Link to={`/admin/content/faqs/${f.id}/edit`} className="btn btn-sm btn-outline-primary me-1" title="Edit FAQ">
                        <i className="bi bi-pencil" />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={async () => {
                          if (!window.confirm('Delete this FAQ?')) return;
                          await api.delete(`/admin/faqs/${f.id}`);
                          loadAll();
                        }}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && tab === 'blog' && (
        <div className="sm-admin-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr>
                  <th>Article</th>
                  <th>Category</th>
                  <th>Read Time</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img src={p.featuredImage} alt="" className="rounded object-fit-cover" style={{ width: 52, height: 36 }} />
                        <div>
                          <div className="fw-semibold">{p.titleEn}</div>
                          <div className="text-muted">{p.titleAr}</div>
                        </div>
                      </div>
                    </td>
                    <td>{p.categoryEn}</td>
                    <td>{p.readTimeMin} min</td>
                    <td>{p.isPublished ? <span className="badge text-bg-success">Published</span> : <span className="badge text-bg-secondary">Draft</span>}</td>
                    <td className="text-end text-nowrap">
                      <Link to={`/admin/content/blog/${p.id}/edit`} className="btn btn-sm btn-outline-primary me-1" title="Edit Article">
                        <i className="bi bi-pencil" />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={async () => {
                          if (!window.confirm('Delete this article?')) return;
                          await api.delete(`/admin/blog/${p.id}`);
                          loadAll();
                        }}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && tab === 'messages' && (
        <div className="sm-admin-card">
          {messages.length === 0 ? (
            <p className="text-muted small mb-0">No inquiries or contact messages yet.</p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`p-3 border rounded mb-2 ${m.isRead ? 'bg-white' : 'bg-warning-subtle'}`}>
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <div>
                    <strong className="small">{m.subject}</strong>
                    <div className="text-muted small">{m.fullName} &bull; {m.email} {m.phone ? `• ${m.phone}` : ''}</div>
                    <p className="small mb-0 mt-2" style={{ whiteSpace: 'pre-line' }}>{m.message}</p>
                  </div>
                  {!m.isRead && (
                    <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => markRead(m.id)}>
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
