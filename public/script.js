// ==================== BUSYA AI - НОВАЯ АРХИТЕКТУРА ====================

class BusyaAI {
    constructor() {
        // Состояние приложения
        this.state = {
            currentModel: 'busya-ai-6',
            isAuthenticated: false,
            currentUser: null,
            isProcessing: false,
            chatHistory: [],
            attachedFiles: [],
            isRecording: false,
            recognition: null,
            mediaRecorder: null,
            recordingTimeout: null,
            recordingInterval: null,
            isTtsPlaying: false,
            ttsQueue: [],
            yandexSttActive: false,
            yandexTtsActive: false,
            browserSttActive: false, // Браузерное STT
            useBrowserStt: false, // Использовать браузерное STT вместо Yandex
            selectedVoice: 'jane', // Голос по умолчанию
            autoTtsEnabled: true, // Автоматическое озвучивание ответов и сообщений
            currentChatId: null, // ID текущего чата
            thinkModeEnabled: false, // Режим рассуждений
            // Демо-режим
            isDemoMode: false,
            demoTimeLeft: 5 * 60, // 5 минут в секундах
            demoTimer: null
        };
        
        // Доступные голоса Yandex TTS
        this.voices = [
            { id: 'alena', name: 'Алена (жен.)', description: 'Женский голос' },
            { id: 'filipp', name: 'Филипп (муж.)', description: 'Мужской голос' },
            { id: 'ermil', name: 'Ермил (муж.)', description: 'Мужской голос' },
            { id: 'jane', name: 'Джейн (жен.)', description: 'Нейтральный женский голос' },
            { id: 'madirus', name: 'Мадирус (муж.)', description: 'Мужской голос' },
            { id: 'omazh', name: 'Омаж (жен.)', description: 'Женский голос' },
            { id: 'zahar', name: 'Захар (муж.)', description: 'Мужской голос' },
            { id: 'dasha', name: 'Даша (жен.)', description: 'Женский голос' },
            { id: 'julia', name: 'Юлия (жен.)', description: 'Женский голос' },
            { id: 'lera', name: 'Лера (жен.)', description: 'Женский голос' },
            { id: 'masha', name: 'Маша (жен.)', description: 'Женский голос' },
            { id: 'marina', name: 'Марина (жен.)', description: 'Женский голос' },
            { id: 'alexander', name: 'Александр (муж.)', description: 'Мужской голос' },
            { id: 'kirill', name: 'Кирилл (муж.)', description: 'Мужской голос' },
            { id: 'anton', name: 'Антон (муж.)', description: 'Мужской голос' }
        ];
        
        // Puter.js интеграция
        this.puter = null;
        this.puterAvailable = false;
        
        // DOM элементы
        this.elements = {};
        
        // Модели AI
        this.models = {
            'busya-ai-6': { name: 'Busya AI 6', model: 'gpt-5.1', description: 'Самая мощная модель Busya AI', provider: 'megallm', supportsReasoning: true, supportsVision: true },
            'busya-ai-57': { name: 'Busya AI 5.7', model: 'gpt-5', description: 'Продвинутая модель с улучшенными возможностями', provider: 'megallm', supportsReasoning: true, supportsVision: true },
            'busya-ai-55': { name: 'Busya AI 5.5', model: 'claude-sonnet-4-5-20250929', description: 'Модель с высокой точностью ответов', provider: 'megallm', supportsReasoning: true, supportsVision: true },
            'busya-ai-45': { name: 'Busya AI 4.5', model: 'gemini-2.5-pro', description: 'Универсальная модель для различных задач', provider: 'megallm', supportsReasoning: true, supportsVision: true },
            'busya-ai-41': { name: 'Busya AI 4.1', model: 'deepseek-r1-distill-llama-70b', description: 'Модель с глубоким анализом', provider: 'megallm', supportsReasoning: true },
            'busya-ai-4': { name: 'Busya AI 4', model: 'deepseek-ai/deepseek-v3.1', description: 'Быстрая и эффективная модель', provider: 'megallm', supportsReasoning: true },
            'vision': { name: 'Busya Vision', model: 'gpt-4-vision', description: 'Анализ изображений', provider: 'megallm-vision' },
            'ocr': { name: 'Busya OCR', model: 'ocr', description: 'Распознавание текста', provider: 'megallm-ocr' }
        };
        
        this.init();
    }
    
    // Инициализация приложения
    async init() {
        console.log('🚀 Инициализация Busya AI...');
        
        // Получаем DOM элементы
        this.getElements();
        
        // Проверяем наличие элементов
        this.validateElements();
        
        // Инициализируем Puter.js
        await this.initPuter();
        
        // Устанавливаем обработчики событий
        this.setupEventListeners();
        
        // Загружаем настройки
        this.loadSettings();
        
        // Добавляем ссылку на Telegram канал
        this.addTelegramLink();
        
        // Инициализируем селектор моделей
        this.initModelSelector();
        
        // Инициализируем селектор голосов
        this.initVoiceSelector();
        
        // Инициализируем селекторы в input bar
        this.initInputBarSelectors();
        
        // Инициализируем историю чатов
        this.initChatHistory();
        
        // Загружаем историю чата (legacy)
        this.loadChatHistory();
        
        // Загружаем историю чата для текущего пользователя
        this.loadUserChatHistory();
        
        // Показываем приветственное сообщение (только если нет истории)
        this.showWelcomeMessage();
        
        console.log('✅ Busya AI готов к работе!');
    }
    
    // Инициализация селектора моделей (выпадающий список)
    initModelSelector() {
        const container = document.querySelector('.model-selector-container');
        if (!container) return;
        
        // Получаем текущую модель
        const currentModel = this.models[this.state.currentModel];
        
        container.innerHTML = `
            <div class="model-selector-dropdown">
                <button class="model-selector-btn" id="model-selector-btn">
                    <span class="model-selector-current">
                        <span class="model-name">${currentModel ? currentModel.name : 'Выберите модель'}</span>
                        <span class="model-arrow">▼</span>
                    </span>
                </button>
                <div class="model-selector-menu" id="model-selector-menu" style="display: none;">
                    ${Object.keys(this.models).map(modelId => {
            const model = this.models[modelId];
                        const isActive = modelId === this.state.currentModel ? 'active' : '';
                        return `
                            <div class="model-selector-item ${isActive}" data-model="${modelId}">
                <div class="model-selector-name">${model.name}</div>
                                <div class="model-selector-desc">${model.description}</div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
        
        // Получаем элементы
        const btn = document.getElementById('model-selector-btn');
        const menu = document.getElementById('model-selector-menu');
        const items = menu.querySelectorAll('.model-selector-item');
        
        // Обработчик клика на кнопку
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = menu.style.display !== 'none';
                menu.style.display = isOpen ? 'none' : 'block';
                if (!isOpen) {
                    btn.querySelector('.model-arrow').textContent = '▲';
                    // Закрываем при клике вне меню
                    setTimeout(() => {
                        document.addEventListener('click', closeMenu);
                    }, 0);
                } else {
                    btn.querySelector('.model-arrow').textContent = '▼';
                    document.removeEventListener('click', closeMenu);
                }
            });
        }
        
        // Функция закрытия меню
        const closeMenu = (e) => {
            if (!menu.contains(e.target) && !btn.contains(e.target)) {
                menu.style.display = 'none';
                btn.querySelector('.model-arrow').textContent = '▼';
                document.removeEventListener('click', closeMenu);
            }
        };
        
        // Обработчики выбора модели
        items.forEach(item => {
            item.addEventListener('click', () => {
                const modelId = item.dataset.model;
                this.changeModel(modelId);
                menu.style.display = 'none';
                btn.querySelector('.model-arrow').textContent = '▼';
                document.removeEventListener('click', closeMenu);
            });
        });
    }
    
    // Инициализация селектора голосов
    initVoiceSelector() {
        const selector = document.getElementById('voice-selector');
        if (!selector) return;
        
        selector.innerHTML = '';
        
        this.voices.forEach(voice => {
            const voiceItem = document.createElement('div');
            voiceItem.className = 'voice-selector-item';
            if (voice.id === this.state.selectedVoice) {
                voiceItem.classList.add('active');
            }
            voiceItem.dataset.voice = voice.id;
            voiceItem.innerHTML = `
                <div class="voice-name">${voice.name}</div>
                <div class="voice-desc">${voice.description}</div>
            `;
            voiceItem.addEventListener('click', () => {
                this.changeVoice(voice.id);
                // Обновляем UI
                document.querySelectorAll('.voice-selector-item').forEach(item => {
                    item.classList.remove('active');
                });
                voiceItem.classList.add('active');
            });
            selector.appendChild(voiceItem);
        });
    }
    
    // Обновление селектора голосов
    updateVoiceSelector() {
        document.querySelectorAll('.voice-selector-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.voice === this.state.selectedVoice) {
                item.classList.add('active');
            }
        });
    }
    
    // Получение DOM элементов
    getElements() {
        this.elements = {
            // Модальные окна
            authModal: document.getElementById('auth-modal'),
            mainApp: document.getElementById('main-app'),
            imageModal: document.getElementById('image-generation-modal'),
            
            // Авторизация
            loginBtn: document.getElementById('login-btn'),
            registerBtn: document.getElementById('register-btn'),
            skipAuthBtn: document.getElementById('skip-auth-btn'),
            authStatus: document.getElementById('auth-status'),
            statusIndicator: document.getElementById('status-indicator'),
            statusMessage: document.getElementById('status-message'),
            
            // Пользователь
            userInfo: document.getElementById('user-info'),
            userName: document.getElementById('user-name'),
            userStatus: document.getElementById('user-status'),
            switchAccountBtn: document.getElementById('switch-account-btn'),
            logoutBtn: document.getElementById('logout-btn'),
            
            // Модели
            modelCards: document.querySelectorAll('.model-card'),
            
            // Чат
            chatMessages: document.getElementById('chat-messages'),
            messageInput: document.getElementById('message-input'),
            sendBtn: document.getElementById('send-btn'),
            
            // Действия
            voiceBtn: document.getElementById('voice-btn'),
            fileBtn: document.getElementById('file-btn'),
            thinkBtn: document.getElementById('think-btn'),
            imageBtn: document.getElementById('image-btn'),
            clearChatBtn: document.getElementById('clear-chat-btn'),
            exportChatBtn: document.getElementById('export-chat-btn'),
            
            // Файлы
            fileInput: document.getElementById('file-input'),
            imageInput: document.getElementById('image-input'),
            attachedFiles: document.getElementById('attached-files'),
            attachedFilesList: document.getElementById('attached-files-list'),
            clearFilesBtn: document.getElementById('clear-files-btn'),
            
            // Изображения
            imagePrompt: document.getElementById('image-prompt'),
            imageModel: document.getElementById('image-model'),
            generateImageBtn: document.getElementById('generate-image-btn'),
            closeImageBtn: document.getElementById('close-image-btn'),
            imageResult: document.getElementById('image-result'),
            imagePreview: document.getElementById('image-preview'),
            downloadImageBtn: document.getElementById('download-image-btn'),
            copyImageBtn: document.getElementById('copy-image-btn'),
            sendImageBtn: document.getElementById('send-image-btn')
        };
    }
    
    // Проверка наличия элементов
    validateElements() {
        const required = ['chatMessages', 'messageInput', 'sendBtn'];
        const missing = required.filter(id => !this.elements[id]);
        
        if (missing.length > 0) {
            console.error('❌ Отсутствуют обязательные элементы:', missing);
            return false;
        }
        
        console.log('✅ Все обязательные элементы найдены');
        return true;
    }

// Инициализация Puter.js
    async initPuter() {
    try {
        if (typeof window.puter !== 'undefined') {
                this.puter = window.puter;
                this.puterAvailable = true;
                console.log('✅ Puter.js загружен!');
                
                // Проверяем доступность AI API
                if (!this.puter.ai || !this.puter.ai.chat) {
                    console.log('⚠️ AI API недоступен в Puter.js');
                }
                
            // Подавляем ошибки socket.io (они не критичны для работы приложения)
            this.suppressSocketIOErrors();
                
            // Проверяем авторизацию с обработкой ошибок
            try {
                const isAuth = await this.checkAuthentication();
                
                if (isAuth) {
                    console.log('✅ Пользователь авторизован');
                    this.state.isAuthenticated = true;
                    this.updateUserInterface();
                    this.hideAuthModal();
                } else {
                    console.log('⚠️ Пользователь не авторизован - требуется авторизация');
                    this.state.isAuthenticated = false;
                    this.state.isDemoMode = false;
                    this.updateUserInterface();
                    this.showAuthModal();
                }
            } catch (authError) {
                // Требуем авторизацию при ошибке
                console.log('⚠️ Ошибка при проверке авторизации, требуется авторизация:', authError.message || authError);
                this.state.isAuthenticated = false;
                this.state.isDemoMode = false;
                this.updateUserInterface();
                this.showAuthModal();
            }
            
            return true;
        }
        } catch (error) {
            console.log('❌ Puter.js недоступен:', error);
            this.puterAvailable = false;
            this.state.isAuthenticated = false;
            this.updateUserInterface();
            this.showAuthModal(); // Показываем модальное окно авторизации
        }
    return false;
}

    // Подавление ошибок socket.io (не критичны для работы)
    suppressSocketIOErrors() {
        const originalError = console.error;
        console.error = function(...args) {
            const message = args.join(' ');
            // Подавляем ошибки socket.io и ERR_NAME_NOT_RESOLVED для api.puter.com
            if (message.includes('socket.io') || 
                (message.includes('api.puter.com') && message.includes('ERR_NAME_NOT_RESOLVED'))) {
                // Не выводим эти ошибки в консоль
                return;
            }
            originalError.apply(console, args);
        };
    }

    // Проверка авторизации
    async checkAuthentication() {
        if (!this.puterAvailable) return false;
        
        try {
            // Используем правильный API для получения пользователя
            let user = null;
            if (this.puter.auth && typeof this.puter.auth.getUser === 'function') {
                user = await this.puter.auth.getUser();
            } else if (this.puter.getUser && typeof this.puter.getUser === 'function') {
                user = await this.puter.getUser();
            } else if (this.puter.user && typeof this.puter.user === 'function') {
                user = await this.puter.user();
            } else {
                console.log('⚠️ API getUser недоступен');
                return false;
            }
            
            if (user && user.username) {
                this.state.isAuthenticated = true;
                this.state.currentUser = user;
                return true;
            }
        } catch (error) {
            // Игнорируем ошибки 401 (Unauthorized) - это нормально для неавторизованных пользователей
            if (error.message && error.message.includes('401')) {
                console.log('ℹ️ Пользователь не авторизован (401)');
            } else if (error.message && (error.message.includes('ERR_NAME_NOT_RESOLVED') || error.message.includes('Failed to fetch'))) {
                console.log('⚠️ Проблема с сетью при проверке авторизации:', error.message);
            } else {
                console.log('⚠️ Ошибка проверки авторизации:', error.message || error);
            }
        }
        
        this.state.isAuthenticated = false;
        this.state.currentUser = null;
        return false;
    }
    
    // Показ модального окна авторизации
    showAuthModal() {
        if (this.elements.authModal) {
            this.elements.authModal.style.display = 'flex';
        }
        if (this.elements.mainApp) {
            this.elements.mainApp.style.display = 'none';
        }
    }
    
    // Скрытие модального окна авторизации
    hideAuthModal() {
        if (this.elements.authModal) {
            this.elements.authModal.style.display = 'none';
        }
        if (this.elements.mainApp) {
            this.elements.mainApp.style.display = 'flex';
        }
    }
    
    // Обновление интерфейса пользователя
    updateUserInterface() {
        if (!this.elements.userInfo || !this.elements.userName || !this.elements.userStatus) return;
        
        const loginSection = document.getElementById('login-section');
        
        if (this.state.isAuthenticated && this.state.currentUser) {
            // Пользователь авторизован - показываем информацию о пользователе
            this.elements.userName.textContent = this.state.currentUser.username || 'Пользователь';
            this.elements.userStatus.textContent = 'Авторизован';
            this.elements.userInfo.style.display = 'flex';
            
            // Скрываем кнопку входа
            if (loginSection) {
                loginSection.style.display = 'none';
            }
            
            // Загружаем историю чата для нового пользователя
            this.loadUserChatHistory();
        } else {
            // Пользователь не авторизован - скрываем информацию о пользователе
            this.elements.userInfo.style.display = 'none';
            
            // Показываем кнопку входа только если не в демо-режиме
            if (loginSection && !this.state.isDemoMode) {
                loginSection.style.display = 'block';
            }
            
            // Загружаем историю для гостя
            this.loadUserChatHistory();
        }
    }
    
    // Обновление статуса авторизации
    updateAuthStatus(type, message) {
        if (!this.elements.statusIndicator || !this.elements.statusMessage) return;
        
        // Очищаем предыдущие классы
        this.elements.statusIndicator.className = 'status-indicator';
        
        // Устанавливаем новый статус
        if (type === 'success') {
            this.elements.statusIndicator.classList.add('success');
        } else if (type === 'error') {
            this.elements.statusIndicator.classList.add('error');
        } else if (type === 'loading') {
            this.elements.statusIndicator.classList.add('loading');
        }
        
        this.elements.statusMessage.textContent = message;
    }
    
    // Запуск демо-режима
    startDemoMode() {
        console.log('🎯 Запуск демо-режима на 5 минут');
        
        // Обновляем интерфейс для демо-режима
        this.updateDemoInterface();
        
        // Запускаем таймер
        this.state.demoTimer = setInterval(() => {
            this.state.demoTimeLeft--;
            this.updateDemoTimer();
            
            if (this.state.demoTimeLeft <= 0) {
                this.endDemoMode();
            }
        }, 1000);
    }
    
    // Обновление интерфейса демо-режима
    updateDemoInterface() {
        const loginSection = document.getElementById('login-section');
        const userInfo = document.getElementById('user-info');
        
        if (loginSection) {
            loginSection.style.display = 'none';
        }
        if (userInfo) {
            userInfo.style.display = 'none';
        }
        
        // Показываем таймер демо-режима
        this.showDemoTimer();
    }
    
    // Показ таймера демо-режима
    showDemoTimer() {
        const sidebarHeader = document.querySelector('.sidebar-header');
        if (!sidebarHeader) return;
        
        // Удаляем существующий таймер
        const existingTimer = document.getElementById('demo-timer');
        if (existingTimer) {
            existingTimer.remove();
        }
        
        // Создаем новый таймер
        const timerDiv = document.createElement('div');
        timerDiv.id = 'demo-timer';
        timerDiv.className = 'demo-timer';
        timerDiv.innerHTML = `
            <div class="demo-info">
                <span class="demo-icon">🎯</span>
                <span class="demo-text">Демо-режим</span>
            </div>
            <div class="demo-countdown" id="demo-countdown">05:00</div>
            <button id="demo-login-btn" class="demo-login-btn">
                <span class="btn-icon">🚀</span>
                Войти
            </button>
        `;
        
        // Добавляем после логотипа
        sidebarHeader.insertBefore(timerDiv, sidebarHeader.children[1]);
        
        // Добавляем обработчик кнопки входа
        const loginBtn = document.getElementById('demo-login-btn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.showAuthModal());
        }
    }
    
    // Обновление таймера
    updateDemoTimer() {
        const countdownElement = document.getElementById('demo-countdown');
        if (!countdownElement) return;
        
        const minutes = Math.floor(this.state.demoTimeLeft / 60);
        const seconds = this.state.demoTimeLeft % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        countdownElement.textContent = timeString;
        
        // Меняем цвет при приближении к концу
        if (this.state.demoTimeLeft <= 60) {
            countdownElement.style.color = '#ff6b6b';
        } else if (this.state.demoTimeLeft <= 180) {
            countdownElement.style.color = '#ffa726';
        }
    }
    
    // Завершение демо-режима
    endDemoMode() {
        console.log('⏰ Демо-режим завершен');
        
        // Останавливаем таймер
        if (this.state.demoTimer) {
            clearInterval(this.state.demoTimer);
            this.state.demoTimer = null;
        }
        
        this.state.isDemoMode = false;
        this.state.demoTimeLeft = 0;
        
        // Показываем кнопку входа
        this.showLoginButton();
        
        // Обновляем интерфейс
        this.updateUserInterface();
    }
    
    // Показ кнопки входа
    showLoginButton() {
        const loginSection = document.getElementById('login-section');
        if (loginSection) {
            loginSection.style.display = 'block';
        }
        
        // Удаляем таймер
        const demoTimer = document.getElementById('demo-timer');
        if (demoTimer) {
            demoTimer.remove();
        }
        
        // Обновляем интерфейс
        this.updateUserInterface();
    }
    
    // Вход в аккаунт
    async login() {
        if (!this.puterAvailable) {
            this.updateAuthStatus('error', 'Puter.js недоступен');
            return;
        }
        
        try {
            this.updateAuthStatus('loading', 'Входим в аккаунт...');
            
            // Используем правильный API signIn() из Puter.js
            if (this.puter.auth && typeof this.puter.auth.signIn === 'function') {
                const result = await this.puter.auth.signIn();
                console.log('✅ Вход выполнен:', result);
                
                const isAuth = await this.checkAuthentication();
                
                if (isAuth) {
                    this.updateAuthStatus('success', 'Успешный вход!');
                    this.state.isAuthenticated = true;
                    
                    // Останавливаем демо-режим если он был активен
                    if (this.state.isDemoMode) {
                        this.endDemoMode();
                    }
                    
                    this.updateUserInterface();
                } else {
                    this.updateAuthStatus('error', 'Ошибка проверки авторизации');
                }
            } else {
                // Fallback - открываем Puter.js в новом окне
                this.updateAuthStatus('info', 'Открываем Puter.js для входа...');
                window.open('https://puter.com/login', '_blank');
                
                // Проверяем авторизацию через некоторое время
                setTimeout(async () => {
                    const isAuth = await this.checkAuthentication();
                    if (isAuth) {
                        this.updateAuthStatus('success', 'Успешный вход!');
                        this.updateUserInterface();
                    } else {
                        this.updateAuthStatus('error', 'Войдите в аккаунт на сайте Puter.com');
                    }
                }, 3000);
            }
        } catch (error) {
            console.log('Ошибка входа:', error);
            
            // Обработка различных типов ошибок
            let errorMessage = 'Ошибка входа';
            
            if (error && error.error === 'auth_window_closed') {
                errorMessage = 'Окно авторизации было закрыто. Попробуйте снова.';
            } else if (error && error.message) {
                if (error.message.includes('ERR_NAME_NOT_RESOLVED') || error.message.includes('Failed to fetch')) {
                    errorMessage = 'Проблема с подключением к серверу. Проверьте интернет-соединение.';
                } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
                    errorMessage = 'Неверные данные для входа. Проверьте логин и пароль.';
                } else {
                    errorMessage = 'Ошибка входа: ' + error.message;
                }
            } else if (typeof error === 'string') {
                errorMessage = error;
            }
            
            this.updateAuthStatus('error', errorMessage);
        }
    }
    
    // Регистрация
    async register() {
        if (!this.puterAvailable) {
            this.updateAuthStatus('error', 'Puter.js недоступен');
            return;
        }
        
        try {
            this.updateAuthStatus('loading', 'Создаем аккаунт...');
            
            // Используем правильный API signIn() из Puter.js (он работает и для регистрации)
            if (this.puter.auth && typeof this.puter.auth.signIn === 'function') {
                const result = await this.puter.auth.signIn();
                console.log('✅ Регистрация/вход выполнен:', result);
                
                const isAuth = await this.checkAuthentication();
                
                if (isAuth) {
                    this.updateAuthStatus('success', 'Аккаунт создан!');
                    this.updateUserInterface();
                } else {
                    this.updateAuthStatus('error', 'Ошибка проверки авторизации');
                }
            } else {
                // Fallback - открываем Puter.js в новом окне
                this.updateAuthStatus('info', 'Открываем Puter.js для регистрации...');
                window.open('https://puter.com/register', '_blank');
                
                // Проверяем авторизацию через некоторое время
                setTimeout(async () => {
                    const isAuth = await this.checkAuthentication();
                    if (isAuth) {
                        this.updateAuthStatus('success', 'Аккаунт создан!');
                        this.updateUserInterface();
                    } else {
                        this.updateAuthStatus('error', 'Зарегистрируйтесь на сайте Puter.com');
                    }
                }, 3000);
            }
        } catch (error) {
            console.log('Ошибка регистрации:', error);
            
            // Обработка различных типов ошибок
            let errorMessage = 'Ошибка регистрации';
            
            if (error && error.error === 'auth_window_closed') {
                errorMessage = 'Окно регистрации было закрыто. Попробуйте снова.';
            } else if (error && error.message) {
                if (error.message.includes('ERR_NAME_NOT_RESOLVED') || error.message.includes('Failed to fetch')) {
                    errorMessage = 'Проблема с подключением к серверу. Проверьте интернет-соединение.';
                } else if (error.message.includes('409') || error.message.includes('Conflict')) {
                    errorMessage = 'Пользователь с таким именем или email уже существует.';
                } else if (error.message.includes('400') || error.message.includes('Bad Request')) {
                    errorMessage = 'Неверные данные. Проверьте правильность заполнения полей.';
                } else {
                    errorMessage = 'Ошибка регистрации: ' + error.message;
                }
            } else if (typeof error === 'string') {
                errorMessage = error;
            }
            
            this.updateAuthStatus('error', errorMessage);
        }
    }
    
    // Пропуск авторизации - ОТКЛЮЧЕНО (авторизация обязательна)
    skipAuth() {
        // Авторизация обязательна - не разрешаем пропускать
        this.showNotification('⚠️ Авторизация обязательна для использования приложения', 'error');
        console.log('⚠️ Попытка пропустить авторизацию - отклонено');
    }
    
    // Выход из аккаунта
    async logout() {
        if (!this.puterAvailable) return;
        
        try {
            // Используем правильный API signOut() из Puter.js
            if (this.puter.auth && typeof this.puter.auth.signOut === 'function') {
                await this.puter.auth.signOut();
                console.log('✅ Выход выполнен');
            } else if (this.puter.auth && typeof this.puter.auth.logout === 'function') {
                await this.puter.auth.logout();
                console.log('✅ Выход выполнен (legacy API)');
            } else {
                console.log('⚠️ API logout недоступен, очищаем состояние вручную');
            }
            
            this.state.isAuthenticated = false;
            this.state.currentUser = null;
            this.updateUserInterface();
            this.showAuthModal();
            console.log('✅ Выход выполнен');
        } catch (error) {
            console.log('Ошибка выхода:', error);
            // Даже если ошибка, очищаем состояние
            this.state.isAuthenticated = false;
            this.state.currentUser = null;
            this.updateUserInterface();
            this.showAuthModal();
        }
    }
    
    // Смена аккаунта
    async switchAccount() {
        await this.logout();
        this.updateAuthStatus('info', 'Войдите в новый аккаунт');
    }
    
    // Ручная проверка авторизации
    async checkAuthManually() {
        this.updateAuthStatus('loading', 'Проверяем авторизацию...');
        
        try {
            const isAuth = await this.checkAuthentication();
            
            if (isAuth) {
                this.updateAuthStatus('success', 'Авторизация подтверждена!');
                this.updateUserInterface();
            } else {
                this.updateAuthStatus('error', 'Авторизация не найдена. Войдите в аккаунт на сайте Puter.com');
            }
        } catch (error) {
            let errorMessage = 'Ошибка при проверке авторизации';
            if (error.message && (error.message.includes('ERR_NAME_NOT_RESOLVED') || error.message.includes('Failed to fetch'))) {
                errorMessage = 'Проблема с подключением к серверу. Проверьте интернет-соединение.';
            } else if (error.message) {
                errorMessage = 'Ошибка: ' + error.message;
            }
            this.updateAuthStatus('error', errorMessage);
        }
    }
    
        // Установка обработчиков событий
    setupEventListeners() {
        // Боковая панель - переключатель
        const sidebarToggle = document.getElementById('sidebar-toggle');
        const sidebar = document.getElementById('sidebar');
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
                console.log('🔄 Боковая панель переключена');
            });
        }
        
        // Авторизация
        if (this.elements.loginBtn) {
            this.elements.loginBtn.addEventListener('click', () => this.login());
        }
        if (this.elements.registerBtn) {
            this.elements.registerBtn.addEventListener('click', () => this.register());
        }
        if (this.elements.skipAuthBtn) {
            this.elements.skipAuthBtn.addEventListener('click', () => this.skipAuth());
        }
        if (this.elements.logoutBtn) {
            this.elements.logoutBtn.addEventListener('click', () => this.logout());
        }
        if (this.elements.switchAccountBtn) {
            this.elements.switchAccountBtn.addEventListener('click', () => this.switchAccount());
        }
        
        // Кнопка проверки авторизации
        const checkAuthBtn = document.getElementById('check-auth-btn');
        if (checkAuthBtn) {
            checkAuthBtn.addEventListener('click', () => this.checkAuthManually());
        }
        
        // Кнопка закрытия модального окна авторизации
        const closeAuthBtn = document.getElementById('close-auth-btn');
        if (closeAuthBtn) {
            closeAuthBtn.addEventListener('click', () => this.hideAuthModal());
        }
        
        // Кнопка "Войти в аккаунт" в верхней части
        const topLoginBtn = document.getElementById('top-login-btn');
        if (topLoginBtn) {
            topLoginBtn.addEventListener('click', () => this.showAuthModal());
        }
        
        // Переключатель автоозвучивания
        const autoTtsToggle = document.getElementById('auto-tts-toggle');
        if (autoTtsToggle) {
            autoTtsToggle.checked = this.state.autoTtsEnabled;
            autoTtsToggle.addEventListener('change', () => {
                this.toggleAutoTts();
                autoTtsToggle.checked = this.state.autoTtsEnabled;
            });
        }
        
        // Переключатель метода STT (Yandex / Browser)
        const sttMethodToggle = document.getElementById('stt-method-toggle');
        if (sttMethodToggle) {
            sttMethodToggle.addEventListener('click', () => {
                this.toggleSttMethod();
            });
        }
        
        // Модели (обработчики устанавливаются в initModelSelector)
        
        // Отправка сообщений
        if (this.elements.sendBtn) {
            this.elements.sendBtn.addEventListener('click', () => this.sendMessage());
        }
        if (this.elements.messageInput) {
            this.elements.messageInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
            this.elements.messageInput.addEventListener('input', () => {
                this.autoResizeTextarea();
            });
        }
        
        // Голосовой ввод
        if (this.elements.voiceBtn) {
            this.elements.voiceBtn.addEventListener('click', () => this.toggleVoiceRecording());
        }
        
        // Файлы
        if (this.elements.fileBtn) {
            this.elements.fileBtn.addEventListener('click', () => this.elements.fileInput.click());
        }
        if (this.elements.fileInput) {
            this.elements.fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        }
        if (this.elements.clearFilesBtn) {
            this.elements.clearFilesBtn.addEventListener('click', () => this.clearAttachedFiles());
        }
        
        // Кнопка Think (режим рассуждений)
        if (this.elements.thinkBtn) {
            this.elements.thinkBtn.addEventListener('click', () => this.toggleThinkMode());
        }
        
        // Drag & Drop для файлов
        this.setupDragAndDrop();
        
        // Изображения
        if (this.elements.imageBtn) {
            this.elements.imageBtn.addEventListener('click', () => this.showImageGeneration());
        }
        if (this.elements.closeImageBtn) {
            this.elements.closeImageBtn.addEventListener('click', () => this.hideImageGeneration());
        }
        if (this.elements.generateImageBtn) {
            this.elements.generateImageBtn.addEventListener('click', () => this.generateImage());
        }
        
        // Действия чата
        // Кнопка нового чата
        const newChatBtn = document.getElementById('new-chat-btn');
        if (newChatBtn) {
            newChatBtn.addEventListener('click', () => this.startNewChat());
        }
        
        if (this.elements.clearChatBtn) {
            this.elements.clearChatBtn.addEventListener('click', () => this.clearChat());
        }
        if (this.elements.exportChatBtn) {
            this.elements.exportChatBtn.addEventListener('click', () => this.exportChat());
        }
        
        console.log('✅ Все обработчики событий установлены');
    }
    
    // Инициализация селекторов в input bar
    initInputBarSelectors() {
        this.initInputModelSelector();
        this.initInputVoiceSelector();
    }
    
    // Инициализация селектора моделей в input bar
    initInputModelSelector() {
        const btn = document.getElementById('input-model-selector-btn');
        const menu = document.getElementById('input-model-menu');
        const textElement = document.getElementById('input-model-text');
        
        if (!btn || !menu || !textElement) return;
        
        // Заполняем меню моделями
        menu.innerHTML = Object.keys(this.models).map(modelId => {
            const model = this.models[modelId];
            const isActive = modelId === this.state.currentModel ? 'active' : '';
            return `
                <div class="model-selector-item ${isActive}" data-model="${modelId}">
                    <div class="model-selector-name">${model.name}</div>
                    <div class="model-selector-desc">${model.description}</div>
                </div>
            `;
        }).join('');
        
        // Устанавливаем текущую модель
        const currentModel = this.models[this.state.currentModel];
        textElement.textContent = currentModel ? currentModel.name : 'Busya AI 6';
        
        // Функция закрытия меню
        const closeMenu = () => {
            menu.style.display = 'none';
            btn.classList.remove('open');
            document.removeEventListener('click', handleOutsideClick);
        };
        
        // Обработчик клика вне меню
        const handleOutsideClick = (e) => {
            if (!menu.contains(e.target) && !btn.contains(e.target)) {
                closeMenu();
            }
        };
        
        // Обработчик клика на кнопку
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = menu.style.display !== 'none';
            
            if (!isOpen) {
                menu.style.display = 'block';
                btn.classList.add('open');
                // Добавляем обработчик клика вне меню
                setTimeout(() => {
                    document.addEventListener('click', handleOutsideClick);
                }, 0);
            } else {
                closeMenu();
            }
        });
        
        // Обработчики выбора модели
        const items = menu.querySelectorAll('.model-selector-item');
        items.forEach(item => {
            item.addEventListener('click', () => {
                const modelId = item.dataset.model;
                this.changeModel(modelId);
                
                // Обновляем текст в input bar
                const model = this.models[modelId];
                textElement.textContent = model.name;
                
                // Обновляем активный элемент
                items.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                
                // Закрываем меню
                closeMenu();
            });
        });
    }
    
    // Инициализация селектора голосов в input bar
    initInputVoiceSelector() {
        const btn = document.getElementById('input-voice-selector-btn');
        const menu = document.getElementById('input-voice-menu');
        const textElement = document.getElementById('input-voice-text');
        
        if (!btn || !menu || !textElement) return;
        
        // Заполняем меню голосами
        menu.innerHTML = this.voices.map(voice => {
            const isActive = voice.id === this.state.selectedVoice ? 'active' : '';
            return `
                <div class="voice-selector-item ${isActive}" data-voice="${voice.id}">
                    <div class="voice-name">${voice.name}</div>
                    <div class="voice-desc">${voice.description}</div>
                </div>
            `;
        }).join('');
        
        // Устанавливаем текущий голос
        const currentVoice = this.voices.find(v => v.id === this.state.selectedVoice);
        textElement.textContent = currentVoice ? currentVoice.name.split(' ')[0] : 'Джейн';
        
        // Функция закрытия меню
        const closeMenu = () => {
            menu.style.display = 'none';
            btn.classList.remove('open');
            document.removeEventListener('click', handleOutsideClick);
        };
        
        // Обработчик клика вне меню
        const handleOutsideClick = (e) => {
            if (!menu.contains(e.target) && !btn.contains(e.target)) {
                closeMenu();
            }
        };
        
        // Обработчик клика на кнопку
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = menu.style.display !== 'none';
            
            if (!isOpen) {
                menu.style.display = 'block';
                btn.classList.add('open');
                // Добавляем обработчик клика вне меню
                setTimeout(() => {
                    document.addEventListener('click', handleOutsideClick);
                }, 0);
            } else {
                closeMenu();
            }
        });
        
        // Обработчики выбора голоса
        const items = menu.querySelectorAll('.voice-selector-item');
        items.forEach(item => {
            item.addEventListener('click', () => {
                const voiceId = item.dataset.voice;
                this.changeVoice(voiceId);
                
                // Обновляем текст в input bar
                const voice = this.voices.find(v => v.id === voiceId);
                textElement.textContent = voice ? voice.name.split(' ')[0] : 'Джейн';
                
                // Обновляем активный элемент
                items.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                
                // Закрываем меню
                closeMenu();
            });
        });
    }
    
    // Смена модели
    changeModel(modelId) {
        if (!this.models[modelId]) return;
        
        // Обновляем активную модель
        const allItems = document.querySelectorAll('.model-selector-item');
        allItems.forEach(item => {
            item.classList.remove('active');
        });
        
        const activeItem = document.querySelector(`[data-model="${modelId}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
        
        // Обновляем кнопку селектора в сайдбаре
        const btn = document.getElementById('model-selector-btn');
        if (btn) {
            const model = this.models[modelId];
            btn.querySelector('.model-name').textContent = model.name;
        }
        
        // Обновляем кнопку селектора в input bar
        const inputBtn = document.getElementById('input-model-text');
        if (inputBtn) {
            const model = this.models[modelId];
            inputBtn.textContent = model.name;
        }
        
        this.state.currentModel = modelId;
        console.log(`🔄 Переключились на модель: ${this.models[modelId].name}`);
    }
    
    // Автоматическое изменение размера textarea
    autoResizeTextarea() {
        const textarea = this.elements.messageInput;
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
    
    // Отправка сообщения
    async sendMessage() {
        const message = this.elements.messageInput.value.trim();
        if (!message && this.state.attachedFiles.length === 0) return;
        if (this.state.isProcessing) return;
        
        // ПРОВЕРКА АВТОРИЗАЦИИ - ИИ не работает без авторизации (демо-режим отключен)
        if (!this.state.isAuthenticated) {
            this.showNotification('⚠️ Войдите в аккаунт для использования ИИ', 'error');
            this.showAuthModal();
            return;
        }
        
        // Проверяем, есть ли прикрепленные файлы
        let messageContent = message;
        let hasImages = false;
        
        if (this.state.attachedFiles.length > 0) {
            // Проверяем, есть ли изображения
            const imageFiles = this.state.attachedFiles.filter(file => file.type.startsWith('image/'));
            if (imageFiles.length > 0) {
                hasImages = true;
                
                // Добавляем информацию о файлах к сообщению
                const fileNames = this.state.attachedFiles.map(f => f.name).join(', ');
                messageContent = message ? `${message}\n\n📎 Прикрепленные файлы: ${fileNames}` : `📎 Прикрепленные файлы: ${fileNames}`;
            } else {
                // Обычные файлы (не изображения)
                const fileNames = this.state.attachedFiles.map(f => f.name).join(', ');
                messageContent = message ? `${message}\n\n📎 Прикрепленные файлы: ${fileNames}` : `📎 Прикрепленные файлы: ${fileNames}`;
            }
        }
        
        // Добавляем сообщение пользователя
        this.addMessage('user', messageContent);
        
        // Очищаем поле ввода
        this.elements.messageInput.value = '';
        this.autoResizeTextarea();
        
        // Добавляем в историю
        this.state.chatHistory.push({ role: 'user', content: messageContent });
        
        // Обрабатываем сообщение
        await this.processMessage(message || 'Распознай текст с изображения');
    }
    
    // Обработка сообщения
    async processMessage(message) {
        // ПРОВЕРКА АВТОРИЗАЦИИ - ИИ не работает без авторизации (демо-режим отключен)
        if (!this.state.isAuthenticated) {
            this.addMessage('assistant', '⚠️ Для использования ИИ необходимо войти в аккаунт. Нажмите кнопку "Войти" в верхней части экрана.');
            return;
        }
        
        this.state.isProcessing = true;
        this.updateSendButton();
        
        // Добавляем индикатор "Думаю..." для обычного режима
        let thinkingMessageDiv = null;
        if (!this.state.thinkModeEnabled) {
            thinkingMessageDiv = this.addThinkingIndicator();
        }
        
        try {
            // Если включен режим рассуждений - используем стриминг
            if (this.state.thinkModeEnabled) {
                await this.processThinkingWithStreaming(message);
            } else {
                // Обычный режим без рассуждений
                const response = await this.getAIResponse(message);
                
                // Убираем индикатор "Думаю..."
                if (thinkingMessageDiv) {
                    thinkingMessageDiv.remove();
                }
                
                // Проверяем, является ли ответ стримом (для GPT-5 Pro)
                if (response && typeof response[Symbol.asyncIterator] === 'function') {
                    console.log('🧠 Обрабатываем стриминг рассуждения GPT-5 Pro...');
                    await this.processStreamingResponse(response);
                } else {
                    // Обычный ответ
                    this.addMessage('assistant', response);
                    this.state.chatHistory.push({ role: 'assistant', content: response });
                }
            }
        } catch (error) {
            console.error('Ошибка обработки сообщения:', error);
            
            // Убираем индикатор "Думаю..." при ошибке
            if (thinkingMessageDiv) {
                thinkingMessageDiv.remove();
            }
            
            const errorMessage = 'Извините, произошла ошибка при обработке сообщения.';
            this.addMessage('assistant', errorMessage);
            this.state.chatHistory.push({ role: 'assistant', content: errorMessage });
        } finally {
            this.state.isProcessing = false;
            this.updateSendButton();
        }
    }
    
    // Добавление индикатора "Думаю..."
    addThinkingIndicator() {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message assistant thinking';
        
        const avatar = '🐱';
        const senderName = this.models[this.state.currentModel].name;
        
        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                <div class="message-sender">${senderName}</div>
                <div class="message-text">
                    <div class="thinking-indicator">
                        <span class="thinking-text">💭 Думаю...</span>
                        <span class="thinking-dots">
                            <span class="dot">.</span>
                            <span class="dot">.</span>
                            <span class="dot">.</span>
                        </span>
                    </div>
                </div>
            </div>
        `;
        
        this.elements.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
        
        return messageDiv;
    }
    
    // Обработка рассуждения со стримингом
    async processThinkingWithStreaming(message) {
        console.log('🧠 Запускаем стриминг рассуждения...');
        
        // Создаем контейнер для стримингового сообщения
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message assistant streaming';
        
        const avatar = '🐱';
        const senderName = this.models[this.state.currentModel].name;
        
        const thinkingText = '💭 Думаю...';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                <div class="message-sender">${senderName}</div>
                <div class="message-text streaming-text">
                    <div class="thinking-indicator">
                        <span class="thinking-text">${thinkingText}</span>
                        <span class="thinking-dots">
                            <span class="dot">.</span>
                            <span class="dot">.</span>
                            <span class="dot">.</span>
                        </span>
                    </div>
                </div>
            </div>
        `;
        
        // Добавляем сообщение в чат
        this.elements.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
        
        const textElement = messageDiv.querySelector('.streaming-text');
        let fullContent = '';
        
        try {
            // Получаем стриминговый ответ
            const model = this.models[this.state.currentModel];
            
            // Формируем системный промпт для рассуждения
            const thinkDepth = 'подробно и структурированно (5-7 шагов рассуждения)';
            
            const systemPrompt = `Ты — умный AI-ассистент с аналитическим мышлением. При ответе на вопросы, ты ОБЯЗАТЕЛЬНО должен сначала показать свое рассуждение ${thinkDepth} в следующем структурированном формате:

💭 Рассуждение:

📋 Анализ вопроса:
• Что именно спрашивается
• Ключевые аспекты вопроса
• Контекст и важные детали

🔍 Пошаговое рассуждение:
• Шаг 1: [Первый этап анализа - что нужно понять]
• Шаг 2: [Второй этап - какие факторы учитываем]
• Шаг 3: [Третий этап - промежуточные выводы]
• Шаг 4: [Четвертый этап - углубленный анализ]
• Шаг 5: [Пятый этап - рассмотрение альтернатив]
• Шаг 6: [Шестой этап - проверка логики]
• Шаг 7: [Седьмой этап - финальные выводы]

✅ Промежуточные выводы:
• Что мы выяснили на данный момент
• Какие паттерны обнаружили

⚠️ Потенциальные проблемы:
• Что может пойти не так
• Какие есть ограничения

🎯 Итоговое заключение рассуждения:
• Финальный вывод из рассуждения
• Готовность дать ответ

---

После этого структурированного рассуждения дай основной развернутый ответ на вопрос.

КРИТИЧЕСКИ ВАЖНО: 
1. Рассуждение должно быть показано ПОЛНОСТЬЮ ДО того, как ты начнешь давать финальный ответ
2. Используй ВСЕ указанные разделы рассуждения
3. Каждый шаг должен быть содержательным и детальным
4. Рассуждение помогает пользователю понять твой мыслительный процесс`;
            
            // Формируем сообщения
            const messagesPayload = [
                { role: 'system', content: systemPrompt },
                ...this.state.chatHistory.map(msg => ({
                    role: msg.role === 'user' ? 'user' : 'assistant',
                    content: msg.content
                })),
                { role: 'user', content: message }
            ];
            
            // Выбираем API endpoint в зависимости от провайдера
            let apiUrl = '/api/megallm/vision';
            if (model.provider === 'openrouter') {
                apiUrl = '/api/openrouter/chat';
            }
            
            // Делаем стриминговый запрос
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: model.provider === 'openrouter' ? model.model.replace('openrouter:', '') : model.model,
                    messages: messagesPayload,
                    stream: true
                })
            });
            
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            
            // Обрабатываем стрим
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            
            while (true) {
                const { done, value } = await reader.read();
                
                if (done) break;
                
                const chunk = decoder.decode(value);
                const lines = chunk.split('\n');
                
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        
                        if (data === '[DONE]') continue;
                        
                        try {
                            const parsed = JSON.parse(data);
                            const content = parsed.choices?.[0]?.delta?.content || '';
                            
                            if (content) {
                                fullContent += content;
                                
                                // Обновляем отображение в реальном времени
                                textElement.innerHTML = this.formatMessage(fullContent);
                                
                                // Прокручиваем к последнему сообщению
                                this.scrollToBottom();
                            }
                        } catch (e) {
                            // Игнорируем ошибки парсинга
                        }
                    }
                }
            }
            
            // Убираем класс streaming
            messageDiv.classList.remove('streaming');
            
            // Добавляем действия к сообщению
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'message-actions';
            actionsDiv.innerHTML = this.getMessageActions(fullContent);
            messageDiv.querySelector('.message-content').appendChild(actionsDiv);
            
            // Сохраняем в историю
            this.state.chatHistory.push({ role: 'assistant', content: fullContent });
            
            console.log('✅ Стриминг рассуждения завершен');
            
        } catch (error) {
            console.error('Ошибка стриминга рассуждения:', error);
            textElement.innerHTML = '<div class="error-message">Ошибка при получении ответа</div>';
        }
    }
    
    // Обработка стримингового ответа GPT-5 Pro
    async processStreamingResponse(stream) {
        console.log('🧠 Начинаем обработку стриминга рассуждения...');
        
        // Создаем контейнер для стримингового сообщения
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message assistant streaming';
        
        const avatar = '🐱';
        const senderName = this.models[this.state.currentModel].name;
        
        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                <div class="message-sender">${senderName}</div>
                <div class="message-text streaming-text">
                    <div class="streaming-indicator">
                        <span class="thinking-dots">🧠 Думаю</span>
                        <span class="dots">...</span>
                    </div>
                </div>
            </div>
        `;
        
        // Добавляем сообщение в чат
        this.elements.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
        
        const textElement = messageDiv.querySelector('.streaming-text');
        let fullContent = '';
        
        try {
            for await (const chunk of stream) {
                const content = chunk.text || chunk.content || '';
                if (content) {
                    fullContent += content;
                    
                    // Обновляем отображение в реальном времени
                    textElement.innerHTML = this.formatMessage(fullContent);
                    
                    // Прокручиваем к последнему сообщению
                    this.scrollToBottom();
                    
                    // Небольшая задержка для плавности
                    await new Promise(resolve => setTimeout(resolve, 50));
                }
            }
            
            // Убираем индикатор загрузки
            textElement.innerHTML = this.formatMessage(fullContent);
            
            // Добавляем действия к сообщению
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'message-actions';
            actionsDiv.innerHTML = this.getMessageActions(fullContent);
            messageDiv.querySelector('.message-content').appendChild(actionsDiv);
            
            // Сохраняем в историю
            this.state.chatHistory.push({ role: 'assistant', content: fullContent });
            
            console.log('✅ Стриминг рассуждения завершен');
            
        } catch (error) {
            console.log('Ошибка стриминга:', error);
            textElement.innerHTML = '<div class="error-message">Ошибка при получении ответа</div>';
        }
    }
    
    // Получение ответа от AI
    async getAIResponse(message) {
        // ПРОВЕРКА АВТОРИЗАЦИИ - ИИ не работает без авторизации (демо-режим отключен)
        if (!this.state.isAuthenticated) {
            return '⚠️ Для использования ИИ необходимо войти в аккаунт.';
        }
        
        const model = this.models[this.state.currentModel];
        
        // Добавляем префикс для режима рассуждений - НЕ добавляем в сообщение, используем только системный промпт
        let enhancedMessage = message;
        
        // Если модель OCR от MegaLLM
        if (model.provider === 'megallm-ocr') {
            return await this.getMegaLLMOCRResponse(enhancedMessage, model);
        }
        
        // Если модель Vision от MegaLLM
        if (model.provider === 'megallm-vision') {
            return await this.getMegaLLMVisionResponse(enhancedMessage, model);
        }
        
        // Если модель от MegaLLM, используем MegaLLM API
        if (model.provider === 'megallm') {
            return await this.getMegaLLMResponse(enhancedMessage, model);
        }
        
        // Если модель с reasoning (DeepSeek R1), используем OpenRouter с поддержкой reasoning
        if (model.provider === 'openrouter-reasoning') {
            return await this.getOpenRouterReasoningResponse(enhancedMessage, model);
        }
        
        // Если модель от OpenRouter, используем OpenRouter API
        if (model.provider === 'openrouter') {
            return await this.getOpenRouterResponse(enhancedMessage, model);
        }
        
        // Используем Puter.js
        if (!this.puterAvailable || !this.state.isAuthenticated) {
            return this.getFallbackResponse();
        }
        
        try {
            // Проверяем доступность AI API
            if (!this.puter.ai || !this.puter.ai.chat) {
                console.log('⚠️ AI API недоступен');
                return this.getFallbackResponse();
            }
            
            // Специальный системный промпт для модели "think" (GPT-5 Pro) или режима рассуждений
            let systemPrompt = '';
            if (this.state.currentModel === 'think' || this.state.thinkModeEnabled) {
                const thinkDepth = 'подробно и структурированно (5-7 шагов рассуждения)';
                
                systemPrompt = `Ты — умный AI-ассистент с аналитическим мышлением. При ответе на вопросы, ты ОБЯЗАТЕЛЬНО должен сначала показать свое рассуждение ${thinkDepth} в следующем структурированном формате:

💭 Рассуждение:

📋 Анализ вопроса:
• Что именно спрашивается
• Ключевые аспекты вопроса
• Контекст и важные детали

🔍 Пошаговое рассуждение:
• Шаг 1: [Первый этап анализа - что нужно понять]
• Шаг 2: [Второй этап - какие факторы учитываем]
• Шаг 3: [Третий этап - промежуточные выводы]
• Шаг 4: [Четвертый этап - углубленный анализ]
• Шаг 5: [Пятый этап - рассмотрение альтернатив]
• Шаг 6: [Шестой этап - проверка логики]
• Шаг 7: [Седьмой этап - финальные выводы]

✅ Промежуточные выводы:
• Что мы выяснили на данный момент
• Какие паттерны обнаружили

⚠️ Потенциальные проблемы:
• Что может пойти не так
• Какие есть ограничения

🎯 Итоговое заключение рассуждения:
• Финальный вывод из рассуждения
• Готовность дать ответ

---

После этого структурированного рассуждения дай основной развернутый ответ на вопрос.

КРИТИЧЕСКИ ВАЖНО: 
1. Рассуждение должно быть показано ПОЛНОСТЬЮ ДО того, как ты начнешь давать финальный ответ
2. Используй ВСЕ указанные разделы рассуждения
3. Каждый шаг должен быть содержательным и детальным
4. Рассуждение помогает пользователю понять твой мыслительный процесс`;
            }
            
            // Для модели "think" используем стриминг
            if (this.state.currentModel === 'think') {
                return await this.getStreamingResponse(message, systemPrompt);
            }
            
            const response = await this.puter.ai.chat(message, {
                model: model.model,
                stream: false,
                system: systemPrompt
            });
            
            return response.message?.content || response.content || 'Нет ответа';
        } catch (error) {
            console.log('Ошибка Puter.js:', error);
            
            // Проверяем тип ошибки
            if (error.message && error.message.includes('/gui/')) {
                console.log('⚠️ Ошибка GUI endpoint - используем fallback');
                return this.getFallbackResponse();
            }
            
            return this.getFallbackResponse();
        }
    }
    
    // Получение ответа от MegaLLM OCR (через прокси) - используем Vision API
    async getMegaLLMOCRResponse(message, model) {
        // Проверяем, есть ли прикрепленные изображения
        if (this.state.attachedFiles.length === 0) {
            return 'Пожалуйста, прикрепите изображение для распознавания текста. Используйте кнопку 📎 для загрузки изображения.';
        }
        
        try {
            const file = this.state.attachedFiles[0]; // Берем первое изображение
            
            // Проверяем, что это изображение
            if (!file.type.startsWith('image/')) {
                this.clearAttachedFiles();
                return 'Ошибка: прикрепленный файл не является изображением. Пожалуйста, загрузите изображение (JPG, PNG и т.д.)';
            }
            
            // Конвертируем изображение в base64
            const base64Image = await this.fileToBase64(file);
            
            // Формируем сообщения с контекстом истории
            const messagesPayload = [
                ...this.state.chatHistory.map(msg => ({
                    role: msg.role === 'user' ? 'user' : 'assistant',
                    content: msg.content
                })),
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: message || 'Распознай текст на изображении'
                        },
                        {
                            type: 'image_url',
                            image_url: {
                                url: `data:${file.type};base64,${base64Image}`
                            }
                        }
                    ]
                }
            ];
            
            // Используем Vision API для OCR (как в примере с gpt-4o)
            const response = await fetch('/api/megallm/vision', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'gpt-4o', // Используем gpt-4o для OCR
                    messages: messagesPayload
                })
            });
            
            if (!response.ok) {
                let errorMessage = `MegaLLM OCR error: ${response.status}`;
                try {
                    const responseClone = response.clone();
                    const errorData = await responseClone.json();
                    errorMessage += ` - ${JSON.stringify(errorData)}`;
                    console.error('❌ MegaLLM OCR ошибка:', errorData);
                } catch (e) {
                    try {
                        const errorText = await response.text();
                        errorMessage += ` - ${errorText.substring(0, 200)}`;
                        console.error('❌ MegaLLM OCR ошибка (текст):', errorText);
                    } catch (e2) {
                        console.error('❌ Не удалось прочитать тело ответа:', e2);
                    }
                }
                this.clearAttachedFiles();
                throw new Error(errorMessage);
            }
            
            const data = await response.json();
            const recognizedText = data.choices[0]?.message?.content || 'Текст не распознан';
            
            // Очищаем прикрепленные файлы после успешного распознавания
            this.clearAttachedFiles();
            
            return `📄 Распознанный текст с изображения "${file.name}":\n\n${recognizedText}`;
        } catch (error) {
            console.error('❌ Ошибка MegaLLM OCR:', error);
            this.clearAttachedFiles();
            return `Ошибка при распознавании текста: ${error.message}`;
        }
    }
    
    // Конвертация файла в base64
    async fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                // Убираем префикс data:image/...;base64,
                const base64 = reader.result.split(',')[1];
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }
    
    // Получение ответа от MegaLLM Vision (через прокси)
    async getMegaLLMVisionResponse(message, model) {
        // Проверяем, есть ли прикрепленные изображения
        if (this.state.attachedFiles.length === 0) {
            return 'Пожалуйста, прикрепите изображение для анализа. Используйте кнопку 📎 для загрузки изображения.';
        }
        
        try {
            const file = this.state.attachedFiles[0]; // Берем первое изображение
            
            // Проверяем, что это изображение
            if (!file.type.startsWith('image/')) {
                this.clearAttachedFiles();
                return 'Ошибка: прикрепленный файл не является изображением. Пожалуйста, загрузите изображение (JPG, PNG и т.д.)';
            }
            
            // Конвертируем изображение в base64
            const base64Image = await this.fileToBase64(file);
            
            // Формируем сообщения с контекстом истории
            const messagesPayload = [
                ...this.state.chatHistory.map(msg => ({
                    role: msg.role === 'user' ? 'user' : 'assistant',
                    content: msg.content
                })),
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: message || 'Опиши что ты видишь на этом изображении'
                        },
                        {
                            type: 'image_url',
                            image_url: {
                                url: `data:${file.type};base64,${base64Image}`
                            }
                        }
                    ]
                }
            ];
            
            // Формируем запрос в формате OpenAI Vision API
            const response = await fetch('/api/megallm/vision', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: model.model,
                    messages: messagesPayload
                })
            });
            
            if (!response.ok) {
                let errorMessage = `MegaLLM Vision error: ${response.status}`;
                try {
                    const responseClone = response.clone();
                    const errorData = await responseClone.json();
                    errorMessage += ` - ${JSON.stringify(errorData)}`;
                    console.error('❌ MegaLLM Vision ошибка:', errorData);
                } catch (e) {
                    try {
                        const errorText = await response.text();
                        errorMessage += ` - ${errorText.substring(0, 200)}`;
                        console.error('❌ MegaLLM Vision ошибка (текст):', errorText);
                    } catch (e2) {
                        console.error('❌ Не удалось прочитать тело ответа:', e2);
                    }
                }
                this.clearAttachedFiles();
                throw new Error(errorMessage);
            }
            
            const data = await response.json();
            const analysisResult = data.choices[0]?.message?.content || 'Не удалось проанализировать изображение';
            
            // Очищаем прикрепленные файлы после успешного анализа
            this.clearAttachedFiles();
            
            return `🖼️ Анализ изображения "${file.name}":\n\n${analysisResult}`;
        } catch (error) {
            console.error('❌ Ошибка MegaLLM Vision:', error);
            this.clearAttachedFiles();
            return `Ошибка при анализе изображения: ${error.message}`;
        }
    }
    
    // Получение ответа от MegaLLM API (через прокси) - с поддержкой изображений и reasoning
    async getMegaLLMResponse(message, model) {
        try {
            // Проверяем, есть ли прикрепленные изображения
            let messagesPayload;
            
            // Добавляем системный промпт ТОЛЬКО если режим рассуждений включен вручную
            let systemPrompt = null;
            if (this.state.thinkModeEnabled) {
                const thinkDepth = 'подробно и структурированно (5-7 шагов рассуждения)';
                
                systemPrompt = `Ты — умный AI-ассистент с аналитическим мышлением. При ответе на вопросы, ты ОБЯЗАТЕЛЬНО должен сначала показать свое рассуждение ${thinkDepth} в следующем структурированном формате:

💭 Рассуждение:

📋 Анализ вопроса:
• Что именно спрашивается
• Ключевые аспекты вопроса
• Контекст и важные детали

🔍 Пошаговое рассуждение:
• Шаг 1: [Первый этап анализа - что нужно понять]
• Шаг 2: [Второй этап - какие факторы учитываем]
• Шаг 3: [Третий этап - промежуточные выводы]
• Шаг 4: [Четвертый этап - углубленный анализ]
• Шаг 5: [Пятый этап - рассмотрение альтернатив]
• Шаг 6: [Шестой этап - проверка логики]
• Шаг 7: [Седьмой этап - финальные выводы]

✅ Промежуточные выводы:
• Что мы выяснили на данный момент
• Какие паттерны обнаружили

⚠️ Потенциальные проблемы:
• Что может пойти не так
• Какие есть ограничения

🎯 Итоговое заключение рассуждения:
• Финальный вывод из рассуждения
• Готовность дать ответ

---

После этого структурированного рассуждения дай основной развернутый ответ на вопрос.

КРИТИЧЕСКИ ВАЖНО: 
1. Рассуждение должно быть показано ПОЛНОСТЬЮ ДО того, как ты начнешь давать финальный ответ
2. Используй ВСЕ указанные разделы рассуждения
3. Каждый шаг должен быть содержательным и детальным
4. Рассуждение помогает пользователю понять твой мыслительный процесс`;
            }
            
            if (this.state.attachedFiles.length > 0) {
                const imageFiles = this.state.attachedFiles.filter(file => file.type.startsWith('image/'));
                
                if (imageFiles.length > 0) {
                    // Есть изображения - используем Vision API формат
                    const file = imageFiles[0];
                    const base64Image = await this.fileToBase64(file);
                    
                    messagesPayload = [{
                        role: 'user',
                        content: [
                            {
                                type: 'text',
                                text: message || 'Проанализируй это изображение'
                            },
                            {
                                type: 'image_url',
                                image_url: {
                                    url: `data:${file.type};base64,${base64Image}`
                                }
                            }
                        ]
                    }];
                    
                    // Очищаем файлы после использования
                    this.clearAttachedFiles();
                } else {
                    // Обычные сообщения без изображений
                    messagesPayload = [
                        ...this.state.chatHistory.map(msg => ({
                            role: msg.role === 'user' ? 'user' : 'assistant',
                            content: msg.content
                        })),
                        { role: 'user', content: message }
                    ];
                }
            } else {
                // Обычные сообщения без изображений
                messagesPayload = [
                    ...this.state.chatHistory.map(msg => ({
                        role: msg.role === 'user' ? 'user' : 'assistant',
                        content: msg.content
                    })),
                    { role: 'user', content: message }
                ];
            }
            
            // Добавляем системный промпт ТОЛЬКО если режим рассуждений включен вручную
            if (systemPrompt) {
                messagesPayload.unshift({ role: 'system', content: systemPrompt });
            }
            
            // Используем прокси для обхода CORS (API ключ теперь на сервере)
            const response = await fetch('/api/megallm/vision', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: model.model,
                    messages: messagesPayload
                })
            });
            
            if (!response.ok) {
                // Пытаемся получить детали ошибки
                let errorMessage = `MegaLLM API error: ${response.status}`;
                try {
                    const errorData = await response.json();
                    if (errorData.error) {
                        errorMessage += ` - ${JSON.stringify(errorData.error)}`;
                    } else {
                        errorMessage += ` - ${JSON.stringify(errorData)}`;
                    }
                    console.error('❌ MegaLLM API ошибка:', errorData);
                } catch (e) {
                    const errorText = await response.text();
                    errorMessage += ` - ${errorText.substring(0, 200)}`;
                    console.error('❌ MegaLLM API ошибка (текст):', errorText);
                }
                throw new Error(errorMessage);
            }
            
            const data = await response.json();
            return data.choices[0]?.message?.content || 'Нет ответа';
        } catch (error) {
            console.error('❌ Ошибка MegaLLM API:', error);
            return `Ошибка при обращении к ${model.name}: ${error.message}`;
        }
    }
    
    // Получение стримингового ответа для GPT-5 Pro
    async getStreamingResponse(message, systemPrompt) {
        try {
            const model = this.models[this.state.currentModel];
            
            console.log('🧠 Запускаем стриминг рассуждения GPT-5 Pro...');
            
            const response = await this.puter.ai.chat(message, {
                model: model.model,
                stream: true,
                system: systemPrompt
            });
            
            return response; // Возвращаем стрим для обработки
        } catch (error) {
            console.log('Ошибка стриминга:', error);
            return this.getFallbackResponse();
        }
    }
    
    // Получение ответа от OpenRouter API с поддержкой reasoning
    async getOpenRouterResponse(message, model) {
        try {
            // Проверяем, есть ли прикрепленные изображения
            let messagesPayload;
            
            // Добавляем системный промпт ТОЛЬКО если режим рассуждений включен вручную
            let systemPrompt = null;
            if (this.state.thinkModeEnabled) {
                const thinkDepth = 'подробно и структурированно (5-7 шагов рассуждения)';
                
                systemPrompt = `Ты — умный AI-ассистент с аналитическим мышлением. При ответе на вопросы, ты ОБЯЗАТЕЛЬНО должен сначала показать свое рассуждение ${thinkDepth} в следующем структурированном формате:

💭 Рассуждение:

📋 Анализ вопроса:
• Что именно спрашивается
• Ключевые аспекты вопроса
• Контекст и важные детали

🔍 Пошаговое рассуждение:
• Шаг 1: [Первый этап анализа - что нужно понять]
• Шаг 2: [Второй этап - какие факторы учитываем]
• Шаг 3: [Третий этап - промежуточные выводы]
• Шаг 4: [Четвертый этап - углубленный анализ]
• Шаг 5: [Пятый этап - рассмотрение альтернатив]
• Шаг 6: [Шестой этап - проверка логики]
• Шаг 7: [Седьмой этап - финальные выводы]

✅ Промежуточные выводы:
• Что мы выяснили на данный момент
• Какие паттерны обнаружили

⚠️ Потенциальные проблемы:
• Что может пойти не так
• Какие есть ограничения

🎯 Итоговое заключение рассуждения:
• Финальный вывод из рассуждения
• Готовность дать ответ

---

После этого структурированного рассуждения дай основной развернутый ответ на вопрос.

КРИТИЧЕСКИ ВАЖНО: 
1. Рассуждение должно быть показано ПОЛНОСТЬЮ ДО того, как ты начнешь давать финальный ответ
2. Используй ВСЕ указанные разделы рассуждения
3. Каждый шаг должен быть содержательным и детальным
4. Рассуждение помогает пользователю понять твой мыслительный процесс`;
            }
            
            if (this.state.attachedFiles.length > 0) {
                const imageFiles = this.state.attachedFiles.filter(file => file.type.startsWith('image/'));
                
                if (imageFiles.length > 0) {
                    // Есть изображения - используем Vision API формат
                    const file = imageFiles[0];
                    const base64Image = await this.fileToBase64(file);
                    
                    messagesPayload = [{
                        role: 'user',
                        content: [
                            {
                                type: 'text',
                                text: message || 'Проанализируй это изображение'
                            },
                            {
                                type: 'image_url',
                                image_url: {
                                    url: `data:${file.type};base64,${base64Image}`
                                }
                            }
                        ]
                    }];
                    
                    // Очищаем файлы после использования
                    this.clearAttachedFiles();
                } else {
                    // Обычные сообщения без изображений
                    messagesPayload = [
                        ...this.state.chatHistory.map(msg => ({
                            role: msg.role === 'user' ? 'user' : 'assistant',
                            content: msg.content
                        })),
                        { role: 'user', content: message }
                    ];
                }
            } else {
                // Обычные сообщения без изображений
                messagesPayload = [
                    ...this.state.chatHistory.map(msg => ({
                        role: msg.role === 'user' ? 'user' : 'assistant',
                        content: msg.content
                    })),
                    { role: 'user', content: message }
                ];
            }
            
            // Добавляем системный промпт ТОЛЬКО если режим рассуждений включен вручную
            if (systemPrompt) {
                messagesPayload.unshift({ role: 'system', content: systemPrompt });
            }
            
            // Извлекаем имя модели из формата "openrouter:model/name"
            const modelName = model.model.replace('openrouter:', '');
            
            // Используем прокси для обхода CORS
            const response = await fetch('/api/openrouter/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: modelName,
                    messages: messagesPayload
                })
            });
            
            if (!response.ok) {
                let errorMessage = `OpenRouter API error: ${response.status}`;
                try {
                    const errorData = await response.json();
                    errorMessage += ` - ${JSON.stringify(errorData)}`;
                    console.error('❌ OpenRouter API ошибка:', errorData);
                } catch (e) {
                    const errorText = await response.text();
                    errorMessage += ` - ${errorText.substring(0, 200)}`;
                    console.error('❌ OpenRouter API ошибка (текст):', errorText);
                }
                throw new Error(errorMessage);
            }
            
            const data = await response.json();
            return data.choices[0]?.message?.content || 'Нет ответа';
        } catch (error) {
            console.error('❌ Ошибка OpenRouter API:', error);
            return `Ошибка при обращении к ${model.name}: ${error.message}`;
        }
    }
    
    // Получение ответа от OpenRouter API с поддержкой reasoning (DeepSeek R1)
    async getOpenRouterReasoningResponse(message, model) {
        try {
            // Формируем сообщения для модели с reasoning
            const messagesPayload = [
                ...this.state.chatHistory.map(msg => ({
                    role: msg.role === 'user' ? 'user' : 'assistant',
                    content: msg.content
                })),
                { role: 'user', content: message }
            ];
            
            // Извлекаем имя модели из формата "openrouter:model/name"
            const modelName = model.model.replace('openrouter:', '');
            
            console.log('🧠 Запускаем DeepSeek R1 с reasoning...');
            
            // Используем прокси для обхода CORS
            const response = await fetch('/api/openrouter/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: modelName,
                    messages: messagesPayload
                })
            });
            
            if (!response.ok) {
                let errorMessage = `OpenRouter API error: ${response.status}`;
                try {
                    const errorData = await response.json();
                    errorMessage += ` - ${JSON.stringify(errorData)}`;
                    console.error('❌ OpenRouter API ошибка:', errorData);
                } catch (e) {
                    const errorText = await response.text();
                    errorMessage += ` - ${errorText.substring(0, 200)}`;
                    console.error('❌ OpenRouter API ошибка (текст):', errorText);
                }
                throw new Error(errorMessage);
            }
            
            const data = await response.json();
            const content = data.choices[0]?.message?.content || 'Нет ответа';
            
            console.log('✅ DeepSeek R1 reasoning завершен');
            
            return content;
        } catch (error) {
            console.error('❌ Ошибка OpenRouter Reasoning API:', error);
            return `Ошибка при обращении к ${model.name}: ${error.message}`;
        }
    }
    
    // Fallback ответ
    getFallbackResponse() {
        const model = this.models[this.state.currentModel];
        const modelName = model ? model.name : 'AI модель';
        
        const responses = [
            `Извините, сейчас у меня ограниченный доступ к ${modelName}. Попробуйте войти в аккаунт Puter.js для полного доступа.`,
            `К сожалению, временные ограничения доступа к ${modelName}. Войдите в аккаунт для снятия ограничений.`,
            `Ограниченный режим работы ${modelName}. Для полного доступа требуется авторизация в Puter.js.`,
            `Сейчас ${modelName} недоступна. Войдите в аккаунт Puter.js или попробуйте позже.`,
            `Временные проблемы с ${modelName}. Проверьте авторизацию или попробуйте другую модель.`
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }
    
    // Добавление сообщения
    addMessage(sender, content) {
        this.addMessageToUI(sender, content, true);
        // Автоматически сохраняем историю после каждого сообщения
        this.autoSaveChatHistory();
        
        // Автоматическое озвучивание через Yandex TTS (если включено)
        // Озвучиваем только ответы AI и сообщения пользователя
        if (this.state.autoTtsEnabled && !this.state.isTtsPlaying) {
            // Небольшая задержка перед озвучиванием для лучшего UX
            setTimeout(() => {
                // Озвучиваем и ответы AI, и сообщения пользователя
                this.speakText(content).catch(err => {
                    console.log('Ошибка автоозвучивания:', err);
                });
            }, sender === 'assistant' ? 500 : 300); // Для AI чуть больше задержка
        }
    }
    
    // Форматирование сообщения
    formatMessage(content) {
        // Обработка рассуждения в формате "💭 Рассуждение:"
        if (content.includes('💭 Рассуждение:')) {
            content = this.formatReasoningNew(content);
        }
        
        // Обработка рассуждения GPT-5 Pro (старый формат)
        if (content.includes('<РАССУЖДЕНИЕ>')) {
            content = this.formatReasoning(content);
        }
        
        // Подсветка кода с кнопками копирования и скачивания
        let codeBlockCounter = 0;
        content = content.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, language, code) => {
            codeBlockCounter++;
            const blockId = `code-block-${Date.now()}-${codeBlockCounter}`;
            const lang = language || 'text';
            const escapedCode = code
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
            
            return `<div class="code-block-wrapper">
                <div class="code-block-header">
                    <span class="code-language">${lang}</span>
                    <div class="code-actions">
                        <button class="code-action-btn" onclick="busyaAI.copyCode('${blockId}')" title="Копировать код">
                            <span>📋</span> Копировать
                        </button>
                        <button class="code-action-btn" onclick="busyaAI.downloadCode('${blockId}', '${lang}')" title="Скачать код">
                            <span>💾</span> Скачать
                        </button>
                    </div>
                </div>
                <pre id="${blockId}"><code class="language-${lang}">${escapedCode}</code></pre>
            </div>`;
        });
        
        // Инлайн код
        content = content.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
        
        // Переносы строк
        content = content.replace(/\n/g, '<br>');
        
        // Жирный текст
        content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        return content;
    }
    
    // Копирование кода из блока
    copyCode(blockId) {
        const codeBlock = document.getElementById(blockId);
        if (!codeBlock) return;
        
        const code = codeBlock.textContent;
        navigator.clipboard.writeText(code).then(() => {
            console.log('✅ Код скопирован');
            // Показываем уведомление
            this.showNotification('Код скопирован в буфер обмена', 'success');
        }).catch(err => {
            console.error('❌ Ошибка копирования:', err);
            this.showNotification('Ошибка копирования кода', 'error');
        });
    }
    
    // Скачивание кода из блока
    downloadCode(blockId, language) {
        const codeBlock = document.getElementById(blockId);
        if (!codeBlock) return;
        
        const code = codeBlock.textContent;
        
        // Определяем расширение файла по языку
        const extensions = {
            javascript: 'js',
            typescript: 'ts',
            python: 'py',
            java: 'java',
            cpp: 'cpp',
            c: 'c',
            csharp: 'cs',
            php: 'php',
            ruby: 'rb',
            go: 'go',
            rust: 'rs',
            swift: 'swift',
            kotlin: 'kt',
            html: 'html',
            css: 'css',
            json: 'json',
            xml: 'xml',
            sql: 'sql',
            bash: 'sh',
            shell: 'sh',
            powershell: 'ps1',
            text: 'txt'
        };
        
        const extension = extensions[language.toLowerCase()] || 'txt';
        const filename = `code-${Date.now()}.${extension}`;
        
        const blob = new Blob([code], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        
        URL.revokeObjectURL(url);
        console.log(`💾 Код скачан как ${filename}`);
        this.showNotification(`Код скачан как ${filename}`, 'success');
    }
    
    // Показ уведомления
    showNotification(message, type = 'info') {
        // Создаем элемент уведомления
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Добавляем в body
        document.body.appendChild(notification);
        
        // Показываем с анимацией
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Убираем через 3 секунды
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
    
    // Форматирование нового формата рассуждения "💭 Рассуждение:"
    formatReasoningNew(content) {
        // Разделяем на рассуждение и ответ
        const reasoningMatch = content.match(/💭 Рассуждение:([\s\S]*?)(?=\n\n[^•\-\*\n]|$)/);
        
        if (reasoningMatch) {
            const reasoningText = reasoningMatch[1].trim();
            const answerText = content.replace(/💭 Рассуждение:[\s\S]*?(?=\n\n[^•\-\*\n]|$)/, '').trim();
            
            // Создаем блок рассуждения
            let formatted = '<div class="message-reasoning">';
            formatted += '<div class="reasoning-header">';
            formatted += '<div class="reasoning-title">💭 Рассуждение</div>';
            formatted += '<div class="reasoning-time">думал несколько секунд</div>';
            formatted += '</div>';
            formatted += '<div class="reasoning-content">';
            
            // Форматируем маркированные списки
            const formattedReasoning = reasoningText
                .replace(/\n/g, '<br>')
                .replace(/•/g, '&bull;');
            
            formatted += formattedReasoning;
            formatted += '</div>';
            formatted += '</div>';
            
            // Добавляем основной ответ
            if (answerText) {
                formatted += '<div class="message-answer">' + answerText + '</div>';
            }
            
            return formatted;
        }
        
        return content;
    }
    
    // Форматирование рассуждения GPT-5 Pro (старый формат)
    formatReasoning(content) {
        // Обрабатываем блок рассуждения
        content = content.replace(/<РАССУЖДЕНИЕ>([\s\S]*?)<\/РАССУЖДЕНИЕ>/g, (match, reasoning) => {
            let formatted = '<div class="reasoning-block">';
            formatted += '<span class="reasoning-tag">🧠 РАССУЖДЕНИЕ</span>';
            
            // Обрабатываем анализ проблемы
            reasoning = reasoning.replace(/<АНАЛИЗ_ПРОБЛЕМЫ>([\s\S]*?)<\/АНАЛИЗ_ПРОБЛЕМЫ>/g, 
                '<div class="analysis-section"><strong>📋 Анализ Проблемы:</strong><br>$1</div>');
            
            // Обрабатываем план действий
            reasoning = reasoning.replace(/<ПЛАН_ДЕЙСТВИЙ>([\s\S]*?)<\/ПЛАН_ДЕЙСТВИЙ>/g, 
                '<div class="plan-section"><strong>📝 План Действий:</strong><br>$1</div>');
            
            // Обрабатываем проверку рисков
            reasoning = reasoning.replace(/<ПРОВЕРКА_РИСКОВ>([\s\S]*?)<\/ПРОВЕРКА_РИСКОВ>/g, 
                '<div class="risks-section"><strong>⚠️ Проверка Рисков:</strong><br>$1</div>');
            
            formatted += reasoning;
            formatted += '</div>';
            
            return formatted;
        });
        
        // Обрабатываем блок действия
        content = content.replace(/\*\*\[ДЕЙСТВИЕ\]\*\*([\s\S]*?)(?=\*\*\[|$)/g, 
            '<div class="action-section">$1</div>');
        
        return content;
    }
    
    // Действия с сообщением
    getMessageActions(content) {
        return `
            <button class="action-btn" onclick="busyaAI.copyMessage(this)" title="Копировать">📋</button>
            <button class="action-btn" onclick="busyaAI.speakMessage(this)" title="Озвучить">🔊</button>
            <button class="action-btn" onclick="busyaAI.likeMessage(this)" title="Нравится">👍</button>
            <button class="action-btn" onclick="busyaAI.dislikeMessage(this)" title="Не нравится">👎</button>
        `;
    }
    
    // Копирование сообщения
    copyMessage(button) {
        const messageText = button.closest('.message-content').querySelector('.message-text');
        navigator.clipboard.writeText(messageText.textContent);
        console.log('✅ Сообщение скопировано');
    }
    
    // Озвучивание сообщения
    speakMessage(button) {
        const messageText = button.closest('.message-content').querySelector('.message-text');
        this.speakText(messageText.textContent);
    }
    
    // Озвучивание текста через Yandex TTS (через прокси)
    async speakText(text) {
        try {
            this.state.isTtsPlaying = true;
            this.state.yandexTtsActive = true;
            console.log('🔊 Начало озвучивания через Yandex TTS...');
            
            // Yandex TTS использует form-data, отправляем через прокси
            const formData = new FormData();
            formData.append('text', text);
            formData.append('lang', 'ru-RU');
            formData.append('voice', this.state.selectedVoice || 'jane');
            formData.append('format', 'mp3');
            formData.append('speed', '1.0');
            formData.append('emotion', 'neutral');
            
            // Используем прокси для обхода CORS (API ключ теперь на сервере)
            // НЕ устанавливаем Content-Type вручную - браузер установит его автоматически с boundary для FormData
            const response = await fetch('/api/yandex/tts', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Yandex TTS error: ${response.status} - ${errorText}`);
            }
            
            const audioBlob = await response.blob();
            const audioUrl = URL.createObjectURL(audioBlob);
            const audio = new Audio(audioUrl);
            
            audio.onended = () => {
                URL.revokeObjectURL(audioUrl);
                this.state.isTtsPlaying = false;
                this.state.yandexTtsActive = false;
                console.log('🔊 Озвучивание завершено');
            };
            
            audio.onerror = (error) => {
                console.error('Ошибка воспроизведения:', error);
                this.state.isTtsPlaying = false;
                this.state.yandexTtsActive = false;
            };
            
            await audio.play();
        } catch (error) {
            console.error('Ошибка Yandex TTS:', error);
            this.state.isTtsPlaying = false;
            this.state.yandexTtsActive = false;
            // Fallback на встроенный синтез речи
            if ('speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = 'ru-RU';
                utterance.rate = 0.9;
                utterance.pitch = 1;
                speechSynthesis.speak(utterance);
            }
        }
    }
    
    // Лайк сообщения
    likeMessage(button) {
        button.style.background = 'var(--success-color)';
        console.log('👍 Сообщение понравилось');
    }
    
    // Дизлайк сообщения
    dislikeMessage(button) {
        button.style.background = 'var(--error-color)';
        console.log('👎 Сообщение не понравилось');
    }
    
    // Прокрутка к низу
    scrollToBottom() {
        this.elements.chatMessages.scrollTop = this.elements.chatMessages.scrollHeight;
    }
    
    // Обновление кнопки отправки
    updateSendButton() {
        if (this.elements.sendBtn) {
            this.elements.sendBtn.disabled = this.state.isProcessing;
            this.elements.sendBtn.textContent = this.state.isProcessing ? '⏳' : '➤';
        }
    }
    
    // Голосовой ввод
    toggleVoiceRecording() {
        if (this.state.isRecording) {
            this.stopRecording();
        } else {
            // Выбираем метод STT в зависимости от настроек
            if (this.state.useBrowserStt) {
                this.startBrowserRecording();
            } else {
                this.startYandexRecording();
            }
        }
    }
    
    // Начало записи через Browser STT (Web Speech API)
    async startBrowserRecording() {
        try {
            // Проверяем поддержку Web Speech API
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                console.error('❌ Web Speech API не поддерживается в этом браузере');
                this.showNotification('Браузерное распознавание речи не поддерживается. Используйте Chrome или Edge.', 'error');
                return;
            }
            
            this.state.isRecording = true;
            this.state.browserSttActive = true;
            this.elements.voiceBtn.style.background = 'var(--error-color)';
            this.elements.voiceBtn.textContent = '⏹️';
            console.log('🎤 Начало записи через Browser STT...');
            
            const recognition = new SpeechRecognition();
            recognition.lang = 'ru-RU';
            recognition.continuous = false; // Одноразовое распознавание
            recognition.interimResults = true; // Показываем промежуточные результаты
            recognition.maxAlternatives = 1;
            
            recognition.onstart = () => {
                console.log('🎤 Распознавание речи началось');
                this.showNotification('Говорите...', 'info');
            };
            
            recognition.onresult = (event) => {
                let interimTranscript = '';
                let finalTranscript = '';
                
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript;
                    } else {
                        interimTranscript += transcript;
                    }
                }
                
                // Обновляем поле ввода
                if (finalTranscript) {
                    this.elements.messageInput.value = finalTranscript;
                    console.log('🎤 Распознанный текст:', finalTranscript);
                } else if (interimTranscript) {
                    // Показываем промежуточный результат
                    this.elements.messageInput.value = interimTranscript;
                }
            };
            
            recognition.onerror = (event) => {
                console.error('❌ Ошибка распознавания речи:', event.error);
                let errorMessage = 'Ошибка распознавания речи';
                
                switch (event.error) {
                    case 'no-speech':
                        errorMessage = 'Речь не обнаружена. Попробуйте снова.';
                        break;
                    case 'audio-capture':
                        errorMessage = 'Микрофон не найден или недоступен.';
                        break;
                    case 'not-allowed':
                        errorMessage = 'Доступ к микрофону запрещен. Разрешите доступ в настройках браузера.';
                        break;
                    case 'network':
                        errorMessage = 'Ошибка сети. Проверьте подключение к интернету.';
                        break;
                    default:
                        errorMessage = `Ошибка: ${event.error}`;
                }
                
                this.showNotification(errorMessage, 'error');
                this.stopBrowserRecording();
            };
            
            recognition.onend = () => {
                console.log('🎤 Распознавание речи завершено');
                this.stopBrowserRecording();
            };
            
            // Сохраняем объект recognition для возможности остановки
            this.state.recognition = recognition;
            
            // Запускаем распознавание
            recognition.start();
            
        } catch (error) {
            console.error('❌ Ошибка начала записи через Browser STT:', error);
            this.state.isRecording = false;
            this.state.browserSttActive = false;
            this.elements.voiceBtn.style.background = '';
            this.elements.voiceBtn.textContent = '🎤';
            this.showNotification('Ошибка запуска распознавания речи', 'error');
        }
    }
    
    // Остановка записи через Browser STT
    stopBrowserRecording() {
        if (this.state.recognition) {
            try {
                this.state.recognition.stop();
            } catch (error) {
                console.error('❌ Ошибка остановки распознавания:', error);
            }
            this.state.recognition = null;
        }
        
        this.state.isRecording = false;
        this.state.browserSttActive = false;
        this.elements.voiceBtn.style.background = '';
        this.elements.voiceBtn.textContent = '🎤';
        console.log('🎤 Запись через Browser STT завершена');
    }
    
    // Начало записи через Yandex STT
    async startYandexRecording() {
        try {
            this.state.isRecording = true;
            this.state.yandexSttActive = true;
            this.elements.voiceBtn.style.background = 'var(--error-color)';
            this.elements.voiceBtn.textContent = '⏹️';
            console.log('🎤 Начало записи через Yandex STT...');
            
            // Получаем аудио поток
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            // Используем кодек opus для Yandex STT (требуется OGG контейнер)
            let options = { mimeType: 'audio/ogg;codecs=opus' };
            if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                // Fallback на webm с opus
                options = { mimeType: 'audio/webm;codecs=opus' };
            }
            const mediaRecorder = new MediaRecorder(stream, options);
            const audioChunks = [];
            
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunks.push(event.data);
                }
            };
            
            mediaRecorder.onstop = async () => {
                stream.getTracks().forEach(track => track.stop());
                // Определяем тип blob на основе используемого кодека
                const mimeType = mediaRecorder.mimeType || 'audio/ogg;codecs=opus';
                const audioBlob = new Blob(audioChunks, { type: mimeType });
                await this.sendToYandexSTT(audioBlob);
            };
            
            this.state.mediaRecorder = mediaRecorder;
            mediaRecorder.start();
            
            // Записываем данные каждые 100мс
            const interval = setInterval(() => {
                if (mediaRecorder.state === 'recording') {
                    mediaRecorder.requestData();
                } else {
                    clearInterval(interval);
                }
            }, 100);
            
            this.state.recordingInterval = interval;
            
            // Автоматическая остановка через 30 секунд
            this.state.recordingTimeout = setTimeout(() => {
                this.stopRecording();
            }, 30000);
            
        } catch (error) {
            console.error('Ошибка начала записи:', error);
            this.state.isRecording = false;
            this.state.yandexSttActive = false;
            this.elements.voiceBtn.style.background = '';
            this.elements.voiceBtn.textContent = '🎤';
            alert('Не удалось начать запись. Проверьте разрешения микрофона.');
        }
    }
    
    // Отправка аудио в Yandex STT (через прокси)
    async sendToYandexSTT(audioBlob) {
        try {
            // Определяем формат на основе типа blob
            const isOgg = audioBlob.type.includes('ogg');
            const format = isOgg ? 'oggopus' : 'oggopus'; // Yandex STT требует oggopus
            const fileName = isOgg ? 'audio.ogg' : 'audio.ogg';
            
            // Yandex STT принимает аудио напрямую в формате multipart/form-data
            const formData = new FormData();
            formData.append('topic', 'general');
            formData.append('lang', 'ru-RU');
            formData.append('format', format);
            formData.append('file', audioBlob, fileName);
            
            // Используем прокси для обхода CORS (API ключ теперь на сервере)
            // НЕ устанавливаем Content-Type вручную - браузер установит его автоматически с boundary для FormData
            const response = await fetch('/api/yandex/stt', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Yandex STT error: ${response.status} - ${errorText}`);
            }
            
            const data = await response.json();
            if (data.result) {
                this.elements.messageInput.value = data.result;
                console.log('🎤 Распознанный текст:', data.result);
            } else {
                console.warn('Yandex STT: нет результата', data);
            }
        } catch (error) {
            console.error('Ошибка Yandex STT:', error);
            alert('Ошибка распознавания речи: ' + error.message);
        }
    }
    
    // Остановка записи
    stopRecording() {
        // Останавливаем Browser STT если активен
        if (this.state.browserSttActive) {
            this.stopBrowserRecording();
            return;
        }
        
        // Останавливаем Yandex STT
        if (this.state.recordingInterval) {
            clearInterval(this.state.recordingInterval);
            this.state.recordingInterval = null;
        }
        if (this.state.mediaRecorder && this.state.mediaRecorder.state !== 'inactive') {
            this.state.mediaRecorder.stop();
        }
        if (this.state.recordingTimeout) {
            clearTimeout(this.state.recordingTimeout);
            this.state.recordingTimeout = null;
        }
        this.state.isRecording = false;
        this.state.yandexSttActive = false;
        this.elements.voiceBtn.style.background = '';
        this.elements.voiceBtn.textContent = '🎤';
        console.log('🎤 Запись завершена');
    }
    
    // Обработка загрузки файлов
    handleFileUpload(event) {
        const files = Array.from(event.target.files);
        files.forEach(file => {
            this.state.attachedFiles.push(file);
            this.displayAttachedFile(file);
        });
        
        this.updateAttachedFilesDisplay();
    }
    
    // Отображение прикрепленного файла
    displayAttachedFile(file) {
        const fileDiv = document.createElement('div');
        fileDiv.className = 'attached-file';
        fileDiv.innerHTML = `
            <span>📎 ${file.name}</span>
            <button class="remove-file-btn" onclick="busyaAI.removeAttachedFile('${file.name}')">✕</button>
        `;
        
        this.elements.attachedFilesList.appendChild(fileDiv);
    }
    
    // Удаление прикрепленного файла
    removeAttachedFile(fileName) {
        this.state.attachedFiles = this.state.attachedFiles.filter(file => file.name !== fileName);
        this.updateAttachedFilesDisplay();
    }
    
    // Обновление отображения прикрепленных файлов
    updateAttachedFilesDisplay() {
        if (this.state.attachedFiles.length > 0) {
            this.elements.attachedFiles.style.display = 'block';
        } else {
            this.elements.attachedFiles.style.display = 'none';
        }
    }
    
    // Очистка прикрепленных файлов
    clearAttachedFiles() {
        this.state.attachedFiles = [];
        this.elements.attachedFilesList.innerHTML = '';
        this.updateAttachedFilesDisplay();
    }
    
    // Показ генерации изображений
    showImageGeneration() {
        if (this.elements.imageModal) {
            this.elements.imageModal.classList.add('active');
        }
    }
    
    // Скрытие генерации изображений
    hideImageGeneration() {
        if (this.elements.imageModal) {
            this.elements.imageModal.classList.remove('active');
        }
    }
    
    // Генерация изображения
    async generateImage() {
        const prompt = this.elements.imagePrompt.value.trim();
        if (!prompt) return;
        
        const model = this.elements.imageModel.value;
        
        try {
            this.elements.generateImageBtn.textContent = '⏳ Создаем...';
            this.elements.generateImageBtn.disabled = true;
            
            // Здесь будет логика генерации изображения
            const imageUrl = await this.generateImageWithModel(prompt, model);
            
            this.displayGeneratedImage(imageUrl);
            
        } catch (error) {
            console.error('Ошибка генерации изображения:', error);
        } finally {
            this.elements.generateImageBtn.textContent = '🎨 Создать изображение';
            this.elements.generateImageBtn.disabled = false;
        }
    }
    
    // Генерация изображения с моделью
    async generateImageWithModel(prompt, model) {
        if (!this.puterAvailable || !this.state.isAuthenticated) {
            throw new Error('Puter.js недоступен или пользователь не авторизован');
        }
        
        const response = await this.puter.ai.chat(prompt, {
            model: `openrouter:${model}`,
            output: 'image'
        });
        
        return response;
    }
    
    // Отображение сгенерированного изображения
    displayGeneratedImage(imageUrl) {
        this.elements.imagePreview.innerHTML = `<img src="${imageUrl}" alt="Сгенерированное изображение">`;
        this.elements.imageResult.style.display = 'block';
        
        // Сохраняем URL для действий
        this.currentImageUrl = imageUrl;
    }
    
    // Начать новый чат
    startNewChat() {
        // Сохраняем текущий чат в историю (если есть сообщения)
        if (this.state.chatHistory.length > 0) {
            this.saveCurrentChatToHistory();
        }
        
        // Создаем новый пустой чат в истории
        this.createNewChatInHistory();
        
        // Очищаем текущий чат
        this.clearChatWithoutRemovingFromStorage();
        
        // Показываем приветственное сообщение
        this.showWelcomeMessage();
        
        // Закрываем боковую панель на мобильных устройствах
        const sidebar = document.getElementById('sidebar');
        if (sidebar && window.innerWidth <= 768) {
            sidebar.classList.remove('open');
        }
        
        console.log('💬 Новый чат начат');
    }
    
    // Автоматическое сохранение истории чата
    autoSaveChatHistory() {
        if (this.state.chatHistory.length === 0) return;
        
        // Сохраняем в историю чатов (обновляем текущий чат)
        this.saveCurrentChatToHistory();
        
        const userId = this.getUserId();
        const storageKey = `busya-chat-${userId}`;
        
        try {
            const chatData = {
                messages: [...this.state.chatHistory],
                model: this.state.currentModel,
                lastUpdated: new Date().toISOString()
            };
            
            localStorage.setItem(storageKey, JSON.stringify(chatData));
            // Убираем частые логи для чистоты консоли
            // console.log(`💾 История чата автосохранена для пользователя: ${userId}`);
        } catch (error) {
            console.error('⚠️ Ошибка автосохранения истории:', error);
        }
    }
    
    // Получение ID пользователя
    getUserId() {
        if (this.state.isAuthenticated && this.state.currentUser && this.state.currentUser.username) {
            return this.state.currentUser.username;
        }
        return 'guest';
    }
    
    // Загрузка истории чата для текущего пользователя
    loadUserChatHistory() {
        const userId = this.getUserId();
        const storageKey = `busya-chat-${userId}`;
        
        try {
            const saved = localStorage.getItem(storageKey);
            if (saved) {
                const chatData = JSON.parse(saved);
                if (chatData.messages && chatData.messages.length > 0) {
                    // Восстанавливаем историю
                    this.state.chatHistory = chatData.messages;
                    
            // Восстанавливаем модель (с поддержкой старых названий)
            let modelId = chatData.model;
            // Маппинг старых названий на новые
            const modelMapping = {
                'gpt51': 'busya-ai-6',
                'gpt5': 'busya-ai-57',
                'claude-sonnet-45': 'busya-ai-55',
                'gemini': 'busya-ai-45',
                'deepseek-r1': 'busya-ai-41',
                'deepseek-v3': 'busya-ai-4'
            };
            if (modelMapping[modelId]) {
                modelId = modelMapping[modelId];
            }
            if (this.models[modelId]) {
                this.state.currentModel = modelId;
                this.changeModel(modelId);
            }
                    
                    // Восстанавливаем сообщения в UI
                    this.restoreChatMessages();
                    
                    console.log(`📚 Загружена история чата для ${userId}: ${chatData.messages.length} сообщений`);
                }
            }
        } catch (error) {
            console.error('⚠️ Ошибка загрузки истории чата:', error);
        }
    }
    
    // Восстановление сообщений в UI
    restoreChatMessages() {
        if (this.state.chatHistory.length === 0) return;
        
        this.elements.chatMessages.innerHTML = '';
        
        this.state.chatHistory.forEach(msg => {
            this.addMessageToUI(msg.role, msg.content, false);
        });
        
        this.scrollToBottom();
    }
    
    // Добавление сообщения в UI без сохранения в историю
    addMessageToUI(sender, content, saveToHistory = true) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const avatar = sender === 'user' ? '👤' : '🐱';
        const senderName = sender === 'user' ? 'ПОЛЬЗОВАТЕЛЬ' : this.models[this.state.currentModel].name;
        
        // Получаем текущее время
        const now = new Date();
        const timeString = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        
        // Получаем информацию о модели для AI сообщений
        const modelInfo = sender === 'assistant' ? this.models[this.state.currentModel].name : '';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                <div class="message-sender">${senderName}</div>
                <div class="message-text" draggable="true">${this.formatMessage(content)}</div>
                ${sender === 'assistant' ? `<div class="message-meta">
                    <span class="message-model">📡 ${modelInfo}</span>
                    <span class="message-time">🕐 ${timeString}</span>
                </div>` : `<div class="message-meta">
                    <span class="message-time">🕐 ${timeString}</span>
                </div>`}
                <div class="message-actions">
                    ${this.getMessageActions(content)}
                </div>
            </div>
        `;
        
        this.elements.chatMessages.appendChild(messageDiv);
        
        // Добавляем обработчик перетаскивания текста
        const messageText = messageDiv.querySelector('.message-text');
        if (messageText) {
            messageText.addEventListener('dragstart', (e) => {
                // Получаем текстовое содержимое без HTML тегов
                const textContent = messageText.innerText || messageText.textContent;
                e.dataTransfer.setData('text/plain', textContent);
                e.dataTransfer.effectAllowed = 'copy';
                
                // Визуальная обратная связь
                messageText.style.opacity = '0.5';
            });
            
            messageText.addEventListener('dragend', (e) => {
                messageText.style.opacity = '1';
            });
        }
        
        this.scrollToBottom();
        
        if (saveToHistory) {
            this.state.chatHistory.push({ role: sender, content: content });
        }
    }
    
    // Сохранение чата в память (для экспорта и резервных копий)
    saveChatToMemory() {
        if (this.state.chatHistory.length === 0) return;
        
        const chatData = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            messages: [...this.state.chatHistory],
            model: this.state.currentModel,
            userId: this.getUserId()
        };
        
        // Загружаем существующую память
        let memory = this.loadMemory();
        
        // Добавляем новый чат
        memory.chats.push(chatData);
        
        // Ограничиваем количество сохраненных чатов (максимум 50)
        if (memory.chats.length > 50) {
            memory.chats = memory.chats.slice(-50);
        }
        
        // Сохраняем обновленную память
        this.saveMemory(memory);
        
        console.log('💾 Чат сохранен в память');
    }
    
    // Загрузка памяти
    loadMemory() {
        try {
            const saved = localStorage.getItem('busya-memory');
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (error) {
            console.log('⚠️ Ошибка загрузки памяти:', error);
        }
        
        return {
            chats: [],
            settings: {},
            lastUpdated: new Date().toISOString()
        };
    }
    
    // Сохранение памяти
    saveMemory(memory) {
        try {
            memory.lastUpdated = new Date().toISOString();
            localStorage.setItem('busya-memory', JSON.stringify(memory));
            console.log('💾 Память сохранена');
        } catch (error) {
            console.log('⚠️ Ошибка сохранения памяти:', error);
        }
    }
    
    // Загрузка настроек
    loadSettings() {
        try {
            const saved = localStorage.getItem('busya-settings');
            if (saved) {
                const settings = JSON.parse(saved);
                if (settings.voice) {
                    this.state.selectedVoice = settings.voice;
                }
                if (settings.autoTtsEnabled !== undefined) {
                    this.state.autoTtsEnabled = settings.autoTtsEnabled;
                }
                if (settings.useBrowserStt !== undefined) {
                    this.state.useBrowserStt = settings.useBrowserStt;
                }
            }
            
            // Обновляем UI после загрузки настроек
            this.updateSttMethodButton();
        } catch (error) {
            console.error('⚠️ Ошибка загрузки настроек:', error);
        }
    }
    
    // Сохранение настроек
    saveSettings() {
        try {
            const settings = {
                voice: this.state.selectedVoice,
                autoTtsEnabled: this.state.autoTtsEnabled,
                useBrowserStt: this.state.useBrowserStt,
                lastUpdated: new Date().toISOString()
            };
            localStorage.setItem('busya-settings', JSON.stringify(settings));
            console.log('💾 Настройки сохранены');
        } catch (error) {
            console.error('⚠️ Ошибка сохранения настроек:', error);
        }
    }
    
    // Добавление ссылки на Telegram канал
    addTelegramLink() {
        const sidebarHeader = document.querySelector('.sidebar-header');
        if (!sidebarHeader) return;
        
        // Проверяем, не добавлена ли уже ссылка
        if (document.getElementById('telegram-link')) return;
        
        const telegramLink = document.createElement('a');
        telegramLink.id = 'telegram-link';
        telegramLink.href = 'https://t.me/busyapay';
        telegramLink.target = '_blank';
        telegramLink.rel = 'noopener noreferrer';
        telegramLink.className = 'telegram-link';
        telegramLink.innerHTML = `
            <span class="telegram-icon">📱</span>
            <span class="telegram-text">Telegram канал</span>
        `;
        
        // Добавляем после логотипа или в конец header
        const logo = sidebarHeader.querySelector('.logo');
        if (logo) {
            sidebarHeader.insertBefore(telegramLink, logo.nextSibling);
        } else {
            sidebarHeader.appendChild(telegramLink);
        }
        
        // Добавляем ссылку на Busya Translate
        this.addBusyaTranslateLink();
    }
    
    // Добавление ссылки на Busya Translate
    addBusyaTranslateLink() {
        const sidebarContent = document.querySelector('.sidebar-content');
        if (!sidebarContent) return;
        
        // Проверяем, не добавлена ли уже ссылка
        if (document.getElementById('busya-translate-link')) return;
        
        // Создаем секцию для рекламы
        const translateSection = document.createElement('div');
        translateSection.className = 'translate-section';
        translateSection.innerHTML = `
            <div class="translate-promo">
                <h3>🌐 Busya Translate</h3>
                <p>Мощный переводчик с поддержкой множества языков!</p>
                <a href="https://busyatrans.yhub.net/" target="_blank" rel="noopener noreferrer" id="busya-translate-link" class="translate-link">
                    <span class="translate-icon">🚀</span>
                    <span class="translate-text">Попробовать Busya Translate</span>
                </a>
            </div>
        `;
        
        // Добавляем в конец sidebar-content
        sidebarContent.appendChild(translateSection);
    }
    
    // Смена голоса
    changeVoice(voiceId) {
        if (this.voices.find(v => v.id === voiceId)) {
            this.state.selectedVoice = voiceId;
            this.saveSettings();
            this.updateVoiceSelector();
            
            // Обновляем текст в input bar
            const inputVoiceText = document.getElementById('input-voice-text');
            if (inputVoiceText) {
                const voice = this.voices.find(v => v.id === voiceId);
                inputVoiceText.textContent = voice ? voice.name.split(' ')[0] : 'Джейн';
            }
            
            console.log(`🔊 Голос изменен на: ${this.voices.find(v => v.id === voiceId).name}`);
        }
    }
    
    // Переключение автоматического озвучивания
    toggleAutoTts() {
        this.state.autoTtsEnabled = !this.state.autoTtsEnabled;
        this.saveSettings();
        const status = this.state.autoTtsEnabled ? 'включено' : 'выключено';
        console.log(`🔊 Автоозвучивание ${status}`);
        return this.state.autoTtsEnabled;
    }
    
    // Переключение между Yandex STT и Browser STT
    toggleSttMethod() {
        this.state.useBrowserStt = !this.state.useBrowserStt;
        this.saveSettings();
        
        const method = this.state.useBrowserStt ? 'Browser STT (Web Speech API)' : 'Yandex STT';
        console.log(`🎤 Метод распознавания речи: ${method}`);
        this.showNotification(`Метод распознавания: ${method}`, 'info');
        
        // Обновляем UI кнопки переключения
        this.updateSttMethodButton();
        
        return this.state.useBrowserStt;
    }
    
    // Обновление кнопки переключения метода STT
    updateSttMethodButton() {
        const sttToggleBtn = document.getElementById('stt-method-toggle');
        if (sttToggleBtn) {
            if (this.state.useBrowserStt) {
                sttToggleBtn.classList.add('active');
                sttToggleBtn.title = 'Переключить на Yandex STT';
            } else {
                sttToggleBtn.classList.remove('active');
                sttToggleBtn.title = 'Переключить на Browser STT';
            }
        }
    }
    
    // Настройка Drag & Drop для файлов
    setupDragAndDrop() {
        const inputArea = document.getElementById('input-area');
        const messageInput = document.getElementById('message-input');
        
        if (!inputArea || !messageInput) return;
        
        // Предотвращаем стандартное поведение браузера
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            inputArea.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
            
            // Также для всего документа
            document.body.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            });
        });
        
        // Подсветка при наведении файла
        inputArea.addEventListener('dragenter', () => {
            inputArea.classList.add('drag-over');
        });
        
        inputArea.addEventListener('dragleave', (e) => {
            // Проверяем, что мы действительно покинули область
            if (e.target === inputArea) {
                inputArea.classList.remove('drag-over');
            }
        });
        
        inputArea.addEventListener('dragover', () => {
            inputArea.classList.add('drag-over');
        });
        
        // Обработка сброса файлов
        inputArea.addEventListener('drop', (e) => {
            inputArea.classList.remove('drag-over');
            
            const files = Array.from(e.dataTransfer.files);
            if (files.length > 0) {
                console.log('📎 Файлы перетащены:', files.map(f => f.name).join(', '));
                
                // Добавляем файлы в список прикрепленных
                files.forEach(file => {
                    this.state.attachedFiles.push(file);
                    this.displayAttachedFile(file);
                });
                
                this.updateAttachedFilesDisplay();
                
                // Показываем уведомление
                this.showNotification(`Прикреплено файлов: ${files.length}`, 'success');
            }
        });
        
        console.log('✅ Drag & Drop настроен');
    }
    
    // Очистка чата
    clearChat() {
        this.elements.chatMessages.innerHTML = '';
        this.state.chatHistory = [];
        
        // Очищаем сохраненную историю для текущего пользователя
        const userId = this.getUserId();
        const storageKey = `busya-chat-${userId}`;
        localStorage.removeItem(storageKey);
        
        console.log('🗑️ Чат очищен');
    }
    
    // Очистка чата без удаления из хранилища (для переключения между чатами)
    clearChatWithoutRemovingFromStorage() {
        this.elements.chatMessages.innerHTML = '';
        this.state.chatHistory = [];
        console.log('🗑️ Чат очищен (без удаления из хранилища)');
    }
    
    // Экспорт чата
    exportChat() {
        if (this.state.chatHistory.length === 0) {
            console.log('❌ Нет сообщений для экспорта');
            return;
        }
        
        const chatText = this.state.chatHistory.map(msg => 
            `${msg.role === 'user' ? 'Пользователь' : 'AI'}: ${msg.content}`
        ).join('\n\n');
        
        const blob = new Blob([chatText], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
        
            const a = document.createElement('a');
            a.href = url;
        a.download = `busya-chat-${new Date().toISOString().split('T')[0]}.txt`;
            a.click();
        
            URL.revokeObjectURL(url);
        console.log('📤 Чат экспортирован');
    }
    
    // Загрузка истории чата (legacy - для совместимости)
    loadChatHistory() {
        // Загружаем память
        const memory = this.loadMemory();
        
        if (memory.chats.length > 0) {
            console.log(`📚 Загружено ${memory.chats.length} чатов из памяти`);
            
            // Показываем информацию о памяти в консоли
            memory.chats.forEach((chat, index) => {
                const date = new Date(chat.timestamp).toLocaleString('ru-RU');
                console.log(`💬 Чат ${index + 1}: ${date} (${chat.messages.length} сообщений, модель: ${chat.model})`);
            });
        } else {
            console.log('📚 История чата пуста');
        }
    }
    
    // Показ приветственного сообщения
    showWelcomeMessage() {
        if (this.state.chatHistory.length === 0) {
            setTimeout(() => {
                this.addMessage('assistant', 'Привет! Я Busya AI - космическая кошка с ИИ! 🐱✨ Готова помочь!');
            }, 1000);
        }
    }
    
    // ==================== ИСТОРИЯ ЧАТОВ ====================
    
    // Инициализация истории чатов
    initChatHistory() {
        this.loadChatHistoryList();
        console.log('📚 История чатов инициализирована');
    }
    
    // Загрузка списка чатов
    loadChatHistoryList() {
        const userId = this.getUserId();
        const storageKey = `busya-chats-${userId}`;
        
        try {
            const saved = localStorage.getItem(storageKey);
            const chats = saved ? JSON.parse(saved) : [];
            
            this.displayChatHistory(chats);
            console.log(`📚 Загружено ${chats.length} чатов для ${userId}`);
        } catch (error) {
            console.error('⚠️ Ошибка загрузки истории чатов:', error);
            this.displayChatHistory([]);
        }
    }
    
    // Отображение истории чатов
    displayChatHistory(chats) {
        const chatHistoryList = document.getElementById('chat-history-list');
        if (!chatHistoryList) return;
        
        if (chats.length === 0) {
            chatHistoryList.innerHTML = '<div class="chat-history-empty">История чатов пуста</div>';
            return;
        }
        
        chatHistoryList.innerHTML = chats.map((chat, index) => {
            const date = new Date(chat.timestamp);
            const dateStr = date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
            const timeStr = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
            const messageCount = chat.messages.length;
            const title = chat.title || this.generateChatTitle(chat.messages);
            
            return `
                <div class="chat-history-item" data-chat-id="${chat.id}">
                    <div class="chat-history-content" onclick="busyaAI.loadChatById('${chat.id}')">
                        <div class="chat-history-title">${title}</div>
                        <div class="chat-history-meta">
                            <span class="chat-history-date">${dateStr} ${timeStr}</span>
                            <span class="chat-history-count">${messageCount} сообщ.</span>
                        </div>
                    </div>
                    <button class="chat-history-delete" onclick="busyaAI.deleteChatById('${chat.id}')" title="Удалить чат">
                        🗑️
                    </button>
                </div>
            `;
        }).join('');
    }
    
    // Генерация заголовка чата из первого сообщения
    generateChatTitle(messages) {
        if (!messages || messages.length === 0) return 'Новый чат';
        
        const firstUserMessage = messages.find(m => m.role === 'user');
        if (!firstUserMessage) return 'Новый чат';
        
        const content = firstUserMessage.content;
        const maxLength = 40;
        
        if (content.length <= maxLength) {
            return content;
        }
        
        return content.substring(0, maxLength) + '...';
    }
    
    // Сохранение текущего чата в историю
    saveCurrentChatToHistory() {
        if (this.state.chatHistory.length === 0) return;
        
        const userId = this.getUserId();
        const storageKey = `busya-chats-${userId}`;
        
        try {
            // Загружаем существующие чаты
            const saved = localStorage.getItem(storageKey);
            const chats = saved ? JSON.parse(saved) : [];
            
            // Проверяем, есть ли уже этот чат (по ID, если он установлен)
            if (this.state.currentChatId) {
                const existingChatIndex = chats.findIndex(c => c.id === this.state.currentChatId);
                if (existingChatIndex !== -1) {
                    // Обновляем существующий чат
                    chats[existingChatIndex] = {
                        id: this.state.currentChatId,
                        timestamp: new Date().toISOString(),
                        messages: [...this.state.chatHistory],
                        model: this.state.currentModel,
                        title: this.generateChatTitle(this.state.chatHistory)
                    };
                    
                    // Сохраняем
                    localStorage.setItem(storageKey, JSON.stringify(chats));
                    
                    // Обновляем отображение
                    this.displayChatHistory(chats);
                    
                    console.log('💾 Чат обновлен в истории');
                    return;
                }
            }
            
            // Создаем новый чат
            const newChatId = Date.now().toString();
            const newChat = {
                id: newChatId,
                timestamp: new Date().toISOString(),
                messages: [...this.state.chatHistory],
                model: this.state.currentModel,
                title: this.generateChatTitle(this.state.chatHistory)
            };
            
            // Устанавливаем ID текущего чата
            this.state.currentChatId = newChatId;
            
            // Добавляем в начало списка
            chats.unshift(newChat);
            
            // Ограничиваем количество сохраненных чатов (максимум 50)
            if (chats.length > 50) {
                chats.pop();
            }
            
            // Сохраняем
            localStorage.setItem(storageKey, JSON.stringify(chats));
            
            // Обновляем отображение
            this.displayChatHistory(chats);
            
            console.log('💾 Чат сохранен в историю');
        } catch (error) {
            console.error('⚠️ Ошибка сохранения чата в историю:', error);
        }
    }
    
    // Создание нового пустого чата в истории
    createNewChatInHistory() {
        const userId = this.getUserId();
        const storageKey = `busya-chats-${userId}`;
        
        try {
            // Загружаем существующие чаты
            const saved = localStorage.getItem(storageKey);
            const chats = saved ? JSON.parse(saved) : [];
            
            // Создаем новый пустой чат
            const newChatId = Date.now().toString();
            const newChat = {
                id: newChatId,
                timestamp: new Date().toISOString(),
                messages: [],
                model: this.state.currentModel,
                title: 'Новый чат'
            };
            
            // Устанавливаем ID текущего чата
            this.state.currentChatId = newChatId;
            
            // Добавляем в начало списка
            chats.unshift(newChat);
            
            // Ограничиваем количество сохраненных чатов (максимум 50)
            if (chats.length > 50) {
                chats.pop();
            }
            
            // Сохраняем
            localStorage.setItem(storageKey, JSON.stringify(chats));
            
            // Обновляем отображение
            this.displayChatHistory(chats);
            
            console.log('💾 Новый чат создан в истории');
        } catch (error) {
            console.error('⚠️ Ошибка создания нового чата в истории:', error);
        }
    }
    
    // Загрузка чата по ID
    loadChatById(chatId) {
        const userId = this.getUserId();
        const storageKey = `busya-chats-${userId}`;
        
        try {
            const saved = localStorage.getItem(storageKey);
            const chats = saved ? JSON.parse(saved) : [];
            
            const chat = chats.find(c => c.id === chatId);
            if (!chat) {
                console.error('❌ Чат не найден:', chatId);
                return;
            }
            
            // Сохраняем текущий чат перед переключением (если есть сообщения и это другой чат)
            if (this.state.chatHistory.length > 0 && this.state.currentChatId !== chatId) {
                this.saveCurrentChatToHistory();
            }
            
            // Загружаем чат (с поддержкой старых названий моделей)
            this.state.chatHistory = chat.messages || [];
            let modelId = chat.model || 'busya-ai-6';
            // Маппинг старых названий на новые
            const modelMapping = {
                'gpt51': 'busya-ai-6',
                'gpt5': 'busya-ai-57',
                'claude-sonnet-45': 'busya-ai-55',
                'gemini': 'busya-ai-45',
                'deepseek-r1': 'busya-ai-41',
                'deepseek-v3': 'busya-ai-4'
            };
            if (modelMapping[modelId]) {
                modelId = modelMapping[modelId];
            }
            this.state.currentModel = modelId;
            this.state.currentChatId = chatId;
            
            // Обновляем UI
            this.changeModel(this.state.currentModel);
            this.restoreChatMessages();
            
            // Закрываем боковую панель на мобильных устройствах
            const sidebar = document.getElementById('sidebar');
            if (sidebar && window.innerWidth <= 768) {
                sidebar.classList.remove('open');
            }
            
            console.log(`📚 Загружен чат: ${chat.title}`);
        } catch (error) {
            console.error('⚠️ Ошибка загрузки чата:', error);
        }
    }
    
    // Удаление чата по ID
    deleteChatById(chatId) {
        const userId = this.getUserId();
        const storageKey = `busya-chats-${userId}`;
        
        try {
            const saved = localStorage.getItem(storageKey);
            const chats = saved ? JSON.parse(saved) : [];
            
            const filteredChats = chats.filter(c => c.id !== chatId);
            
            localStorage.setItem(storageKey, JSON.stringify(filteredChats));
            
            // Обновляем отображение
            this.displayChatHistory(filteredChats);
            
            console.log('🗑️ Чат удален:', chatId);
        } catch (error) {
            console.error('⚠️ Ошибка удаления чата:', error);
        }
    }
    
    // ==================== РЕЖИМ РАССУЖДЕНИЙ ====================
    
    // Переключение режима рассуждений
    toggleThinkMode() {
        this.state.thinkModeEnabled = !this.state.thinkModeEnabled;
        
        // Обновляем визуальное состояние кнопки
        if (this.elements.thinkBtn) {
            if (this.state.thinkModeEnabled) {
                this.elements.thinkBtn.classList.add('active');
                console.log('💭 Режим рассуждений включен');
                this.showNotification('Режим рассуждений включен', 'info');
            } else {
                this.elements.thinkBtn.classList.remove('active');
                console.log('💭 Режим рассуждений выключен');
                this.showNotification('Режим рассуждений выключен', 'info');
            }
        }
        
        return this.state.thinkModeEnabled;
    }
    
}

// Инициализация приложения
let busyaAI;

document.addEventListener('DOMContentLoaded', () => {
    busyaAI = new BusyaAI();
});

// Глобальные функции для onclick
window.busyaAI = busyaAI;
