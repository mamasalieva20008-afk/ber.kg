
import { useEffect, useState } from 'react';
import './Chats.css';

function Chats({ onClose, item = null }) {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = localStorage.getItem('access');

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  const loadChats = async () => {
    try {
      const response = await fetch('/api/chats/', { headers });

      if (!response.ok) {
        throw new Error('Не удалось загрузить чаты.');
      }

      const data = await response.json();
      const list = Array.isArray(data) ? data : data.results || [];
      setChats(list);
      return list;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (chat) => {
    setSelectedChat(chat);

    try {
      const response = await fetch(
        `/api/messages/?chat=${chat.id}`,
        { headers }
      );

      if (!response.ok) {
        throw new Error('Не удалось загрузить сообщения.');
      }

      const data = await response.json();
      const list = Array.isArray(data) ? data : data.results || [];
      setMessages(list);
    } catch (err) {
      setError(err.message);
      setMessages([]);
    }
  };

  const startChat = async () => {
    if (!item) return;

    try {
      const response = await fetch('/api/chats/', {
        method: 'POST',
        headers,
        body: JSON.stringify({ item: item.id }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || 'Не удалось создать чат.');
      }

      const chat = await response.json();
      const list = await loadChats();
      const actualChat = list.find((entry) => entry.id === chat.id) || chat;

      await loadMessages(actualChat);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      const list = await loadChats();

      if (item) {
        try {
          const response = await fetch('/api/chats/', {
            method: 'POST',
            headers,
            body: JSON.stringify({ item: item.id }),
          });

          if (!response.ok) {
            const data = await response.json();
            throw new Error(data.detail || 'Не удалось открыть чат.');
          }

          const chat = await response.json();
          const actualChat = list.find((entry) => entry.id === chat.id) || chat;
          await loadMessages(actualChat);
        } catch (err) {
          setError(err.message);
        }
      } else if (list.length > 0) {
        await loadMessages(list[0]);
      }
    };

    initialize();
  }, []);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || !selectedChat) return;

    try {
      const response = await fetch('/api/messages/', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          chat: selectedChat.id,
          text: message.trim(),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || 'Не удалось отправить сообщение.');
      }

      const newMessage = await response.json();
      setMessages((prev) => [...prev, newMessage]);
      setMessage('');
    } catch (err) {
      setError(err.message);
    }
  };

  const currentUsername = localStorage.getItem('username');

  return (
    <div className="chats-overlay" onClick={onClose}>
      <div className="chats-window" onClick={(e) => e.stopPropagation()}>
        <div className="chats-header">
          <div>
            <span className="chats-eyebrow">ОБЩЕНИЕ</span>
            <h2>Мои сообщения</h2>
          </div>
          <button className="chats-close" onClick={onClose}>×</button>
        </div>

        {error && <div className="chats-error">{error}</div>}

        <div className="chats-body">
          <aside className="chats-sidebar">
            <div className="chats-sidebar-title">Все диалоги</div>

            {loading ? (
              <p className="chats-empty">Загрузка...</p>
            ) : chats.length === 0 ? (
              <p className="chats-empty">Пока нет диалогов</p>
            ) : (
              chats.map((chat) => (
                <button
                  key={chat.id}
                  className={`chat-preview ${selectedChat?.id === chat.id ? 'active' : ''}`}
                  onClick={() => loadMessages(chat)}
                >
                  <span className="chat-avatar">♡</span>
                  <span className="chat-preview-text">
                    <strong>
                      {chat.item_title || `Объявление №${chat.item}`}
                    </strong>
                    <small>
                      {chat.owner === currentUsername
                        ? `Покупатель: ${chat.requester || ''}`
                        : `Владелец: ${chat.owner || ''}`}
                    </small>
                  </span>
                </button>
              ))
            )}
          </aside>

          <section className="chat-conversation">
            {selectedChat ? (
              <>
                <div className="conversation-header">
                  <div className="chat-avatar">♡</div>
                  <div>
                    <strong>
                      {selectedChat.item_title ||
                        `Объявление №${selectedChat.item}`}
                    </strong>
                    <small>
                      {selectedChat.owner === currentUsername
                        ? selectedChat.requester
                        : selectedChat.owner}
                    </small>
                  </div>
                </div>

                <div className="messages-list">
                  {messages.length === 0 ? (
                    <div className="messages-empty">
                      <span>♡</span>
                      <p>Начните общение!</p>
                      <small>Напишите первое сообщение о вещи.</small>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`message-bubble ${
                          msg.sender === currentUsername ? 'mine' : 'theirs'
                        }`}
                      >
                        <p>{msg.text}</p>
                        <small>
                          {msg.created_at
                            ? new Date(msg.created_at).toLocaleString('ru-RU', {
                                day: '2-digit',
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : ''}
                        </small>
                      </div>
                    ))
                  )}
                </div>

                <form className="message-form" onSubmit={sendMessage}>
                  <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Напишите сообщение..."
                  />
                  <button type="submit" disabled={!message.trim()}>
                    Отправить →
                  </button>
                </form>
              </>
            ) : (
              <div className="messages-empty">
                <span>♡</span>
                <p>Выберите диалог</p>
                <small>Здесь будут ваши сообщения.</small>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default Chats;
