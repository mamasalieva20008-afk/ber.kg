
import { useEffect, useState } from 'react';

function Profile({ onClose }) {
  const [profile, setProfile] = useState(null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('access');

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const loadProfile = async () => {
    try {
      const [profileResponse, itemsResponse] = await Promise.all([
        fetch('/api/auth/me/', { headers }),
        fetch('/api/my-items/', { headers }),
      ]);

      if (!profileResponse.ok || !itemsResponse.ok) {
        throw new Error('Не удалось загрузить личный кабинет.');
      }

      const profileData = await profileResponse.json();
      const itemsData = await itemsResponse.json();

      setProfile(profileData);
      setItems(Array.isArray(itemsData) ? itemsData : itemsData.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const deleteItem = async (id) => {
    if (!window.confirm('Удалить это объявление?')) return;

    try {
      const response = await fetch(`/api/items/${id}/`, {
        method: 'DELETE',
        headers,
      });

      if (!response.ok) {
        throw new Error('Не удалось удалить объявление.');
      }

      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const updateProfile = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/auth/me/', {
        method: 'PATCH',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: profile.email,
          phone: profile.phone,
          city: profile.city,
        }),
      });

      if (!response.ok) {
        throw new Error('Не удалось обновить профиль.');
      }

      alert('Профиль успешно обновлён!');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="modal-overlay">Загружаем профиль...</div>;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>

        <span className="eyebrow">ЛИЧНЫЙ КАБИНЕТ</span>
        <h2>Привет, {profile?.username}!</h2>
        <p className="modal-subtitle">
          Управляй своими объявлениями и контактными данными.
        </p>

        {error && <p className="form-error">{error}</p>}

        <form className="create-form" onSubmit={updateProfile}>
          <label>Email</label>
          <input
            type="email"
            value={profile?.email || ''}
            onChange={(e) =>
              setProfile({ ...profile, email: e.target.value })
            }
          />

          <label>Телефон</label>
          <input
            value={profile?.phone || ''}
            onChange={(e) =>
              setProfile({ ...profile, phone: e.target.value })
            }
          />

          <label>Город</label>
          <input
            value={profile?.city || ''}
            onChange={(e) =>
              setProfile({ ...profile, city: e.target.value })
            }
          />

          <button className="submit-item">Сохранить профиль</button>
        </form>

        <div className="profile-items">
          <h3>Мои объявления ({items.length})</h3>

          {items.length === 0 ? (
            <p className="profile-empty">
              У тебя пока нет опубликованных объявлений.
            </p>
          ) : (
            items.map((item) => (
              <div className="profile-item" key={item.id}>
                {item.image && (
                  <img src={item.image} alt={item.title} />
                )}

                <div>
                  <strong>{item.title}</strong>
                  <p>{item.city}</p>
                </div>

                <button
                  className="delete-item"
                  onClick={() => deleteItem(item.id)}
                >
                  Удалить
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
