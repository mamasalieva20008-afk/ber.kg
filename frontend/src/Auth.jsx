
import { useState } from 'react';

function Auth({ onClose, onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    phone: '',
    city: 'Бишкек',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isRegister) {
        const registerResponse = await fetch('/api/auth/register/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });

        const registerData = await registerResponse.json();

        if (!registerResponse.ok) {
          throw new Error(
            Object.values(registerData).flat().join(' ')
          );
        }
      }

      const loginResponse = await fetch('/api/auth/token/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: form.username,
          password: form.password,
        }),
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error('Неверный логин или пароль.');
      }

      localStorage.setItem('access', loginData.access);
      localStorage.setItem('refresh', loginData.refresh);
      localStorage.setItem('username', form.username);

      onLogin(form.username);
      onClose();
    } catch (err) {
      setError(err.message || 'Произошла ошибка.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>

        <span className="eyebrow">BER.KG COMMUNITY</span>

        <h2>{isRegister ? 'Создать аккаунт' : 'С возвращением!'}</h2>

        <p className="modal-subtitle">
          {isRegister
            ? 'Присоединяйся к сообществу добрых дел.'
            : 'Войди, чтобы продолжить.'}
        </p>

        <form className="create-form" onSubmit={handleSubmit}>
          <label>Имя пользователя</label>
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Твой логин"
            required
          />

          {isRegister && (
            <>
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="example@mail.com"
                required
              />

              <label>Телефон</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+996..."
              />

              <label>Город</label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                required
              />
            </>
          )}

          <label>Пароль</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Минимум 8 символов"
            minLength={8}
            required
          />

          {error && <p className="form-error">{error}</p>}

          <button className="submit-item" disabled={loading}>
            {loading
              ? 'Подождите...'
              : isRegister
                ? 'Зарегистрироваться'
                : 'Войти'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Уже есть аккаунт?' : 'Ещё нет аккаунта?'}
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
          >
            {isRegister ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Auth;
