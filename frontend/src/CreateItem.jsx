import { useEffect, useState } from 'react';

function CreateItem({ onClose, onCreated }) {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    condition: 'good',
    city: 'Бишкек',
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/categories/')
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data.results || [];
        setCategories(list);

        if (list.length) {
          setForm((prev) => ({
            ...prev,
            category: String(list[0].id),
          }));
        }
      })
      .catch(() => setError('Не удалось загрузить категории.'));
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('access');

    if (!token) {
      setError('Сначала войдите в аккаунт.');
      return;
    }

    if (!image) {
      setError('Добавьте фотографию вещи.');
      return;
    }

    setLoading(true);
    setError('');

    const data = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      data.append(key, value);
    });

    data.append('image', image);

    try {
      const response = await fetch('/api/items/', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: data,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          Object.values(result).flat().join(' ') ||
          'Не удалось создать объявление.'
        );
      }

      onCreated();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          ×
        </button>

        <span className="eyebrow">НОВАЯ ИСТОРИЯ</span>
        <h2>Отдать вещь</h2>

        <p className="modal-subtitle">
          Заполни информацию, чтобы вещь нашла новый дом.
        </p>

        <form onSubmit={handleSubmit} className="create-form">
          <label>Название вещи</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Например, уютное кресло"
            required
          />

          <label>Описание</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Расскажи немного о вещи..."
            required
          />

          <label>Категория</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label>Состояние</label>
          <select
            name="condition"
            value={form.condition}
            onChange={handleChange}
          >
            <option value="new">Как новая</option>
            <option value="excellent">Отличное</option>
            <option value="good">Хорошее</option>
            <option value="fair">Удовлетворительное</option>
            <option value="repair">Требует ремонта</option>
          </select>

          <label>Город</label>
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="Бишкек"
            required
          />

          <label>Фотография</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            required
          />

          {image && (
            <p className="file-name">
              Выбрано: {image.name}
            </p>
          )}

          {error && <p className="form-error">{error}</p>}

          <button className="submit-item" disabled={loading}>
            {loading ? 'Публикуем...' : 'Опубликовать объявление'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateItem;
