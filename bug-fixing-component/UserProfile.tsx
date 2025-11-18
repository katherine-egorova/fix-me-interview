import React, { useState, useEffect } from 'react';
import './UserProfile.css';

// Типы (частично определены - могут быть ошибки)
interface User {
  id: number;
  name: string;
  email: string;
  bio: string;
}

interface UserProfileProps {
  userId: number;
}

const UserProfile: React.FC<UserProfileProps> = ({ userId }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');

  // Загрузка данных пользователя
  useEffect(() => {
    setLoading(true);
    fetch(`/api/users/${userId}`)
      .then((response) => response.json())
      .then((data) => {
        setUser(data);
        setName(data.name);
        setEmail(data.email);
        setBio(data.bio);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Валидация имени
  const validateName = (value: string) => {
    if (!value.trim()) {
      setNameError('Имя не может быть пустым');
      return false;
    }
    setNameError('');
    return true;
  };

  // Валидация email
  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setEmailError('Некорректный email');
      return false;
    }
    setEmailError('');
    return true;
  };

  // Обработчик изменения имени
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);
    validateName(value);
  };

  // Обработчик изменения email
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    validateEmail(value);
  };

  // Обработчик изменения bio
  const handleBioChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setBio(e.target.value);
  };

  // Сохранение изменений
  const handleSave = async () => {
    if (!validateName(name) || !validateEmail(email)) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, bio }),
      });

      if (!response.ok) {
        throw new Error('Ошибка сохранения');
      }

      const updatedUser = await response.json();
      setUser(updatedUser);
      setSaving(false);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  // Сброс формы
  const handleReset = () => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setBio(user?.bio || '');
    setNameError('');
    setEmailError('');
  };

  // Подписка на события клавиатуры (для демонстрации утечки)
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleReset();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
  }, []);

  // Счетчик символов
  const bioLength = bio.length;

  // Логирование изменений
  useEffect(() => {
    console.log('Пользователь изменен:', user);
  }, [user, name, email, bio]);

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (error && !user) {
    return <div className="error">Ошибка: {error}</div>;
  }

  return (
    <div className="user-profile">
      <h2>Профиль пользователя</h2>

      <div className="form-group">
        <label htmlFor="name">Имя:</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={handleNameChange}
          disabled={saving}
        />
        {nameError && <span className="error-text">{nameError}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="email">Email:</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={handleEmailChange}
          disabled={saving}
        />
        {emailError && <span className="error-text">{emailError}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="bio">О себе:</label>
        <textarea
          id="bio"
          value={bio}
          onChange={handleBioChange}
          disabled={saving}
          rows={4}
        />
        <span className="char-count">{bioLength} / 500 символов</span>
      </div>

      <div className="actions">
        <button onClick={handleSave} disabled={saving}>
          {saving ? 'Сохранение...' : 'Сохранить'}
        </button>
        <button onClick={handleReset} disabled={saving}>
          Сбросить
        </button>
      </div>

      {error && <div className="error">Ошибка: {error}</div>}
    </div>
  );
};

export default UserProfile;

