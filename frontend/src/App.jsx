
import { useEffect, useState } from 'react';
import CreateItem from './CreateItem';
import Auth from './Auth';
import Profile from './Profile';
import Chats from './Chats';
import ItemDetails from './ItemDetails';
import './App.css';

const categories = [
  'Все вещи', 'Мебель', 'Техника', 'Одежда',
  'Посуда', 'Книги', 'Другое',
];

const categoryTranslations = {
  Furniture: 'Мебель',
  Electronics: 'Техника',
  Clothing: 'Одежда',
  Kitchenware: 'Посуда',
  Books: 'Книги',
  Other: 'Другое',
};

const conditionTranslations = {
  new: 'Как новая',
  excellent: 'Отличное',
  good: 'Хорошее',
  fair: 'Удовлетворительное',
  repair: 'Требует ремонта',
};

function App() {
  const [items, setItems] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [activeCategory, setActiveCategory] = useState('Все вещи');
  const [search, setSearch] = useState('');
  const [showFavorites, setShowFavorites] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showChats, setShowChats] = useState(false);

  const [chatItem, setChatItem] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const [username, setUsername] = useState(
    localStorage.getItem('username') || ''
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadItems = async () => {
    try {
      const response = await fetch('/api/items/');

      if (!response.ok) {
        throw new Error('Ошибка загрузки объявлений');
      }

      const data = await response.json();
      const list = Array.isArray(data) ? data : data.results || [];

      setItems(list.map((item) => ({
        id: item.id,
        title: item.title,
        category: categoryTranslations[item.category_name] ||
          item.category_name || 'Другое',
        condition: conditionTranslations[item.condition] || item.condition,
        city: item.city || '',
        image: item.image || '',
        description: item.description || '',
        status: item.status,
        owner: item.owner,
      })));

      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    const token = localStorage.getItem('access');

    if (!token) {
      setFavorites([]);
      return;
    }

    try {
      const response = await fetch('/api/favorites/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) return;

      const data = await response.json();
      const list = Array.isArray(data) ? data : data.results || [];

      setFavorites(list.map((favorite) => favorite.item));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadItems();
    loadFavorites();
  }, []);

  const toggleFavorite = async (id) => {
    const token = localStorage.getItem('access');

    if (!token) {
      setShowAuth(true);
      return;
    }

    const isFavorite = favorites.includes(id);

    try {
      if (isFavorite) {
        const response = await fetch('/api/favorites/', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
        const list = Array.isArray(data) ? data : data.results || [];
        const favorite = list.find((entry) => entry.item === id);

        if (favorite) {
          await fetch(`/api/favorites/${favorite.id}/`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
        }

        setFavorites((prev) => prev.filter((itemId) => itemId !== id));
      } else {
        const response = await fetch('/api/favorites/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ item: id }),
        });

        if (!response.ok) {
          throw new Error('Не удалось добавить в избранное');
        }

        setFavorites((prev) => [...prev, id]);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const openChat = (item = null) => {
    if (!localStorage.getItem('access')) {
      setShowAuth(true);
      return;
    }

    setSelectedItem(null);
    setChatItem(item);
    setShowChats(true);
  };

  const logout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('username');

    setUsername('');
    setFavorites([]);
    setShowProfile(false);
    setShowChats(false);
  };

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      activeCategory === 'Все вещи' || item.category === activeCategory;

    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.city.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());

    const matchesFavorites =
      !showFavorites || favorites.includes(item.id);

    return (
      matchesCategory &&
      matchesSearch &&
      matchesFavorites &&
      item.status !== 'given'
    );
  });

  return (
    <div className="app">
      <header className="header">
        <a href="/" className="logo">
          ber<span>.</span>kg
        </a>

        <nav className="nav">
          <a href="#catalog">Каталог</a>
          <a href="#about">О проекте</a>
        </nav>

        <button
          className={`favorite-nav ${showFavorites ? 'active' : ''}`}
          onClick={() => setShowFavorites(!showFavorites)}
        >
          ♡ Избранное ({favorites.length})
        </button>

        {username && (
          <button
            className="favorite-nav"
            onClick={() => openChat()}
          >
            ✉ Сообщения
          </button>
        )}

        {username ? (
          <div className="user-actions">
            <button
              className="login-button"
              onClick={() => setShowProfile(true)}
            >
              ☺ {username}
            </button>

            <button className="logout-button" onClick={logout}>
              Выйти
            </button>
          </div>
        ) : (
          <button
            className="login-button"
            onClick={() => setShowAuth(true)}
          >
            Войти
          </button>
        )}

        <button
          className="header-button"
          onClick={() => {
            if (username) setShowCreate(true);
            else setShowAuth(true);
          }}
        >
          + Отдать вещь
        </button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="hero-label">
              <span>✳</span> Вещи заслуживают второй жизни
            </div>

            <h1>
              Хорошие вещи.<br />
              <span>Новая история.</span>
            </h1>

            <p>
              Отдавайте то, чем больше не пользуетесь.
              Находите нужное и дарите вещам новую жизнь.
            </p>

            <a href="#catalog" className="hero-button">
              Найти нужную вещь <span>→</span>
            </a>

            <div className="hero-note">
              <span>♡</span> Здесь всё бесплатно
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000"
              alt="Уютный интерьер"
            />

            <div className="image-note">
              <span>✳</span>
              <div>
                <strong>Вторая жизнь вещей</strong>
                <small>Начинается с тебя</small>
              </div>
            </div>
          </div>
        </section>

        <section className="benefits" id="about">
          <div>
            <span className="benefit-icon">♡</span>
            <div>
              <strong>Совершенно бесплатно</strong>
              <p>Никаких цен и комиссий</p>
            </div>
          </div>

          <div>
            <span className="benefit-icon">♧</span>
            <div>
              <strong>Экологичный выбор</strong>
              <p>Меньше отходов — больше пользы</p>
            </div>
          </div>

          <div>
            <span className="benefit-icon">⌂</span>
            <div>
              <strong>Рядом с тобой</strong>
              <p>Находи вещи в своём городе</p>
            </div>
          </div>
        </section>

        <section className="catalog" id="catalog">
          <div className="section-heading">
            <div>
              <span className="eyebrow">КАТАЛОГ</span>
              <h2>
                Вещи ищут <span>новый дом</span>
              </h2>
              <p>
                Возможно, здесь найдётся именно то, что тебе нужно.
              </p>
            </div>

            <span className="item-count">
              {filteredItems.length} объявлений
            </span>
          </div>

          <div className="catalog-controls">
            <div className="search-box">
              <span>⌕</span>
              <input
                placeholder="Что ты ищешь?"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="categories">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category
                    ? 'category active'
                    : 'category'
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {showFavorites && (
            <p className="filter-notice">
              Показаны сохранённые объявления.
              <button onClick={() => setShowFavorites(false)}>
                Показать все
              </button>
            </p>
          )}

          {loading ? (
            <div className="empty-state">
              Загружаем объявления...
            </div>
          ) : error ? (
            <div className="empty-state">{error}</div>
          ) : filteredItems.length === 0 ? (
            <div className="empty-state">
              <span>♡</span>
              <h3>Пока ничего не найдено</h3>
              <p>Попробуй изменить категорию или поисковый запрос.</p>
            </div>
          ) : (
            <div className="item-grid">
              {filteredItems.map((item) => (
                <article className="item-card" key={item.id}>
                  <div className="item-image">
                    {item.image ? (
                      <img src={item.image} alt={item.title} />
                    ) : (
                      <div className="no-image">
                        Фото не добавлено
                      </div>
                    )}

                    <button
                      className={`heart ${
                        favorites.includes(item.id) ? 'selected' : ''
                      }`}
                      onClick={() => toggleFavorite(item.id)}
                    >
                      {favorites.includes(item.id) ? '♥' : '♡'}
                    </button>

                    <span className="free-label">БЕСПЛАТНО</span>
                  </div>

                  <div className="item-info">
                    <span className="item-category">
                      {item.category}
                    </span>

                    <h3>{item.title}</h3>

                    <p className="item-description">
                      {item.description}
                    </p>

                    <div className="item-meta">
                      <span>⌖ {item.city}</span>
                      <span>{item.condition}</span>
                    </div>

                    <button
                      className="details-button"
                      onClick={() => setSelectedItem(item)}
                    >
                      Подробнее <span>→</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="give-section" id="give">
          <div>
            <span className="eyebrow">ТВОЯ ОЧЕРЕДЬ</span>

            <h2>
              У тебя есть вещь,<br />
              которой нужен <span>новый дом?</span>
            </h2>

            <p>
              Не выбрасывай её. Возможно, кто-то давно ищет именно такую.
            </p>
          </div>

          <button
            className="give-button"
            onClick={() => {
              if (username) setShowCreate(true);
              else setShowAuth(true);
            }}
          >
            Добавить объявление →
          </button>
        </section>
      </main>

      <footer className="footer">
        <a href="/" className="logo">
          ber<span>.</span>kg
        </a>
        <p>Дари вещам вторую жизнь.</p>
        <span>© 2026 ber.kg</span>
      </footer>

      {showCreate && (
        <CreateItem
          onClose={() => setShowCreate(false)}
          onCreated={loadItems}
        />
      )}

      {showAuth && (
        <Auth
          onClose={() => setShowAuth(false)}
          onLogin={(name) => {
            setUsername(name);
            loadFavorites();
          }}
        />
      )}

      {showProfile && (
        <Profile onClose={() => setShowProfile(false)} />
      )}

      {showChats && (
        <Chats
          item={chatItem}
          onClose={() => {
            setShowChats(false);
            setChatItem(null);
          }}
        />
      )}

      {selectedItem && (
        <ItemDetails
          item={selectedItem}
          username={username}
          onClose={() => setSelectedItem(null)}
          onContact={() => openChat(selectedItem)}
        />
      )}
    </div>
  );
}

export default App;
