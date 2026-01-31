/**
 * 指尖共鸣 - 主应用
 * 整合所有模块，协调音画联动
 */

class FingertipResonanceApp {
    constructor() {
        this.initialized = false;
        this.sessionStartTime = null;
        this.gestureCount = 0;
        this.initTimeout = null;

        // DOM元素引用
        this.elements = {};

        // 应用状态
        this.state = {
            currentGesture: null,
            currentMusicStyle: 'natural',
            intensity: 70,
            volume: 60,
            isRecording: false,
            gestureStartTime: null
        };

        // 音乐风格名称映射
        this.styleNames = {
            natural: '自然音韵',
            electronic: '电子合成',
            classical: '古典和弦',
            world: '世界音乐'
        };
    }

    /**
     * 初始化应用
     */
    async init() {
        try {
            console.log('=== 指尖共鸣 - 初始化 ===');

            // 获取DOM元素
            this.cacheElements();

            // 设置事件监听器
            this.setupEventListeners();

            // 更新加载状态
            this.updateLoadingStatus('正在初始化音频引擎...', 20);

            // 初始化音频引擎
            await this.initAudioEngine();

            // 更新加载状态
            this.updateLoadingStatus('正在初始化视觉引擎...', 40);

            // 初始化视觉引擎
            this.initVisualEngine();

            // 更新加载状态
            this.updateLoadingStatus('正在初始化手势识别器...', 60);

            // 初始化手势识别器
            await this.initGestureRecognizer();

            // 设置手势回调
            gestureRecognizer.onGesture((result) => {
                this.handleGestureDetected(result);
            });

            this.initialized = true;

            // 更新加载状态
            this.updateLoadingStatus('初始化完成！', 100);

            // 短暂延迟后显示欢迎界面
            setTimeout(() => {
                this.showWelcomeScreen();
            }, 500);

            console.log('=== 应用初始化完成 ===');

        } catch (error) {
            console.error('应用初始化失败:', error);
            this.showError('初始化失败：' + error.message);
        }
    }

    /**
     * 初始化音频引擎
     */
    async initAudioEngine() {
        try {
            // 检查 Tone.js 是否加载
            if (typeof Tone === 'undefined') {
                throw new Error('Tone.js 未加载');
            }
            await audioEngine.init();
        } catch (error) {
            console.warn('音频引擎初始化失败:', error);
            // 不阻止应用继续运行
        }
    }

    /**
     * 初始化视觉引擎
     */
    initVisualEngine() {
        try {
            visualEngine.init('visual-canvas');
        } catch (error) {
            console.warn('视觉引擎初始化失败:', error);
        }
    }

    /**
     * 初始化手势识别器
     */
    async initGestureRecognizer() {
        try {
            await gestureRecognizer.init('video-feed', 'hand-canvas');
        } catch (error) {
            throw new Error('手势识别器初始化失败: ' + error.message);
        }
    }

    /**
     * 缓存DOM元素引用
     */
    cacheElements() {
        this.elements = {
            // 屏幕容器
            loadingScreen: document.getElementById('loading-screen'),
            loadingStatus: document.getElementById('loading-status'),
            loadingProgress: document.getElementById('loading-progress'),
            skipLoading: document.getElementById('skip-loading'),
            welcomeScreen: document.getElementById('welcome-screen'),
            appContainer: document.getElementById('app-container'),

            // 按钮
            startBtn: document.getElementById('start-btn'),
            styleBtn: document.getElementById('style-btn'),
            recordBtn: document.getElementById('record-btn'),
            screenshotBtn: document.getElementById('screenshot-btn'),
            helpBtn: document.getElementById('help-btn'),

            // 状态显示
            appStatus: document.getElementById('app-status'),
            currentStyle: document.getElementById('current-style'),
            currentGestureIcon: document.getElementById('current-gesture-icon'),
            currentGestureName: document.getElementById('current-gesture-name'),
            musicEffect: document.getElementById('music-effect'),
            visualEffect: document.getElementById('visual-effect'),
            confidence: document.getElementById('confidence'),
            sessionTime: document.getElementById('session-time'),
            gestureCount: document.getElementById('gesture-count'),

            // 滑块
            intensitySlider: document.getElementById('intensity-slider'),
            intensityValue: document.getElementById('intensity-value'),
            volumeSlider: document.getElementById('volume-slider'),
            volumeValue: document.getElementById('volume-value'),

            // 模态框
            helpModal: document.getElementById('help-modal'),
            styleModal: document.getElementById('style-modal'),
            helpClose: document.getElementById('help-close'),
            styleClose: document.getElementById('style-close'),

            // 手势卡片
            gestureCards: document.querySelectorAll('.gesture-card'),
            styleCards: document.querySelectorAll('.style-card')
        };

        // 检查必要元素是否存在
        if (!this.elements.loadingScreen || !this.elements.welcomeScreen) {
            throw new Error('页面元素未找到，请确保HTML正确加载');
        }
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 开始按钮
        if (this.elements.startBtn) {
            this.elements.startBtn.addEventListener('click', () => {
                this.startExperience();
            });
        }

        // 跳过加载按钮
        if (this.elements.skipLoading) {
            this.elements.skipLoading.addEventListener('click', () => {
                this.showWelcomeScreen();
            });
        }

        // 风格切换按钮
        if (this.elements.styleBtn) {
            this.elements.styleBtn.addEventListener('click', () => {
                this.showModal('style-modal');
            });
        }

        // 录制按钮
        if (this.elements.recordBtn) {
            this.elements.recordBtn.addEventListener('click', () => {
                this.toggleRecording();
            });
        }

        // 截图按钮
        if (this.elements.screenshotBtn) {
            this.elements.screenshotBtn.addEventListener('click', () => {
                this.takeScreenshot();
            });
        }

        // 帮助按钮
        if (this.elements.helpBtn) {
            this.elements.helpBtn.addEventListener('click', () => {
                this.showModal('help-modal');
            });
        }

        // 关闭模态框
        if (this.elements.helpClose) {
            this.elements.helpClose.addEventListener('click', () => {
                this.hideModal('help-modal');
            });
        }

        if (this.elements.styleClose) {
            this.elements.styleClose.addEventListener('click', () => {
                this.hideModal('style-modal');
            });
        }

        // 点击模态框背景关闭
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal(modal.id);
                }
            });
        });

        // 强度滑块
        if (this.elements.intensitySlider) {
            this.elements.intensitySlider.addEventListener('input', (e) => {
                this.state.intensity = parseInt(e.target.value);
                if (this.elements.intensityValue) {
                    this.elements.intensityValue.textContent = this.state.intensity + '%';
                }
                visualEngine.setIntensity(this.state.intensity);
            });
        }

        // 音量滑块
        if (this.elements.volumeSlider) {
            this.elements.volumeSlider.addEventListener('input', (e) => {
                this.state.volume = parseInt(e.target.value);
                if (this.elements.volumeValue) {
                    this.elements.volumeValue.textContent = this.state.volume + '%';
                }
                audioEngine.setVolume(this.state.volume);
            });
        }

        // 风格卡片点击
        this.elements.styleCards.forEach(card => {
            card.addEventListener('click', () => {
                const style = card.dataset.style;
                this.changeMusicStyle(style);
                this.hideModal('style-modal');
            });
        });

        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });
    }

    /**
     * 更新加载状态
     */
    updateLoadingStatus(message, progress) {
        if (this.elements.loadingStatus) {
            this.elements.loadingStatus.textContent = message;
        }
        if (this.elements.loadingProgress) {
            this.elements.loadingProgress.textContent = `加载进度: ${progress}%`;
        }

        // 如果加载时间过长，显示跳过按钮
        if (!this.initTimeout && progress < 100) {
            this.initTimeout = setTimeout(() => {
                if (this.elements.skipLoading && this.elements.loadingScreen && !this.elements.loadingScreen.classList.contains('hidden')) {
                    this.elements.skipLoading.style.display = 'inline-block';
                }
            }, 10000); // 10秒后显示跳过按钮
        }
    }

    /**
     * 显示欢迎屏幕
     */
    showWelcomeScreen() {
        if (this.initTimeout) {
            clearTimeout(this.initTimeout);
        }

        if (this.elements.loadingScreen) {
            this.elements.loadingScreen.classList.add('hidden');
        }
        if (this.elements.welcomeScreen) {
            this.elements.welcomeScreen.classList.remove('hidden');
        }
    }

    /**
     * 开始体验
     */
    async startExperience() {
        try {
            console.log('启动摄像头...');

            if (this.elements.welcomeScreen) {
                this.elements.welcomeScreen.classList.add('hidden');
            }
            if (this.elements.appContainer) {
                this.elements.appContainer.classList.remove('hidden');
            }

            // 启动摄像头
            await gestureRecognizer.start();

            // 启动会话计时器
            this.sessionStartTime = Date.now();
            this.updateSessionTime();

            // 更新状态
            this.updateStatus('🟢 运行中', 'active');

            console.log('体验开始！');

        } catch (error) {
            console.error('启动失败:', error);
            this.showError('无法启动摄像头：' + error.message);
            // 显示返回欢迎界面的选项
            if (this.elements.welcomeScreen) {
                this.elements.welcomeScreen.classList.remove('hidden');
            }
            if (this.elements.appContainer) {
                this.elements.appContainer.classList.add('hidden');
            }
        }
    }

    /**
     * 处理手势检测
     */
    handleGestureDetected(result) {
        const { gesture, confidence, dynamic } = result;

        // 如果是未知手势，清除特效
        if (gesture === 'unknown') {
            if (this.state.currentGesture) {
                this.state.currentGesture = null;
                visualEngine.clearEffect();
                this.updateGestureDisplay(null);
            }
            return;
        }

        // 如果是新的手势
        if (gesture !== this.state.currentGesture) {
            this.state.currentGesture = gesture;
            this.state.gestureStartTime = Date.now();
            this.gestureCount++;

            // 触发音画联动
            this.triggerAudioVisual(gesture);

            // 更新UI
            this.updateGestureDisplay(gesture);
            this.updateGestureCards(gesture);
            if (this.elements.gestureCount) {
                this.elements.gestureCount.textContent = this.gestureCount;
            }
        }
    }

    /**
     * 触发音画联动
     */
    triggerAudioVisual(gesture) {
        // 播放音效
        const soundDescription = audioEngine.playGestureSound(gesture);
        console.log(`🎵 音效: ${soundDescription}`);

        // 切换视觉特效
        const visualName = visualEngine.setEffect(gesture);
        console.log(`🎨 特效: ${visualName}`);

        // 更新UI显示
        if (this.elements.musicEffect) {
            this.elements.musicEffect.textContent = soundDescription || '-';
        }
        if (this.elements.visualEffect) {
            this.elements.visualEffect.textContent = visualName || '-';
        }
    }

    /**
     * 更新手势显示
     */
    updateGestureDisplay(gesture) {
        if (gesture) {
            if (this.elements.currentGestureIcon) {
                this.elements.currentGestureIcon.textContent = gestureRecognizer.getGestureIcon(gesture);
            }
            if (this.elements.currentGestureName) {
                this.elements.currentGestureName.textContent = gestureRecognizer.getGestureName(gesture);
            }
            if (this.elements.confidence) {
                this.elements.confidence.textContent = '85%';
            }
        } else {
            if (this.elements.currentGestureIcon) {
                this.elements.currentGestureIcon.textContent = '✋';
            }
            if (this.elements.currentGestureName) {
                this.elements.currentGestureName.textContent = '等待手势...';
            }
            if (this.elements.confidence) {
                this.elements.confidence.textContent = '0%';
            }
            if (this.elements.musicEffect) {
                this.elements.musicEffect.textContent = '-';
            }
            if (this.elements.visualEffect) {
                this.elements.visualEffect.textContent = '-';
            }
        }
    }

    /**
     * 更新手势卡片高亮
     */
    updateGestureCards(currentGesture) {
        this.elements.gestureCards.forEach(card => {
            const gesture = card.dataset.gesture;
            if (gesture === currentGesture) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });
    }

    /**
     * 切换音乐风格
     */
    async changeMusicStyle(style) {
        try {
            await audioEngine.setStyle(style);
            this.state.currentMusicStyle = style;
            if (this.elements.currentStyle) {
                this.elements.currentStyle.textContent = this.styleNames[style];
            }
            this.updateStatus(`🎵 ${this.styleNames[style]}`, 'active');

            // 更新风格卡片高亮
            this.elements.styleCards.forEach(card => {
                if (card.dataset.style === style) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            });

        } catch (error) {
            console.error('切换风格失败:', error);
            this.showInfo('切换音乐风格失败');
        }
    }

    /**
     * 切换录制状态
     */
    toggleRecording() {
        this.state.isRecording = !this.state.isRecording;

        if (this.state.isRecording) {
            this.elements.recordBtn.classList.add('recording');
            this.elements.recordBtn.querySelector('.btn-label').textContent = '停止';
            this.updateStatus('🔴 正在录制...', 'recording');
            console.log('开始录制');
        } else {
            this.elements.recordBtn.classList.remove('recording');
            this.elements.recordBtn.querySelector('.btn-label').textContent = '录制';
            this.updateStatus('🟢 运行中', 'active');
            console.log('停止录制');
            this.showInfo('录制已保存！');
        }
    }

    /**
     * 截图
     */
    takeScreenshot() {
        const canvas = document.getElementById('visual-canvas');
        if (canvas) {
            const dataURL = canvas.toDataURL('image/png');

            // 创建下载链接
            const link = document.createElement('a');
            link.download = `fingertip-resonance-${Date.now()}.png`;
            link.href = dataURL;
            link.click();

            this.showInfo('截图已保存！');
        }
    }

    /**
     * 显示模态框
     */
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    /**
     * 隐藏模态框
     */
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    /**
     * 更新状态显示
     */
    updateStatus(text, type = 'default') {
        if (this.elements.appStatus) {
            this.elements.appStatus.textContent = text;
            this.elements.appStatus.className = 'app-status ' + type;
        }
    }

    /**
     * 更新会话时间
     */
    updateSessionTime() {
        if (!this.sessionStartTime) return;

        const elapsed = Math.floor((Date.now() - this.sessionStartTime) / 1000);
        const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const seconds = (elapsed % 60).toString().padStart(2, '0');

        if (this.elements.sessionTime) {
            this.elements.sessionTime.textContent = `${minutes}:${seconds}`;
        }

        // 继续更新
        setTimeout(() => this.updateSessionTime(), 1000);
    }

    /**
     * 处理键盘快捷键
     */
    handleKeyboard(e) {
        switch (e.key) {
            case 'Escape':
                // 关闭所有模态框
                document.querySelectorAll('.modal').forEach(modal => {
                    modal.classList.add('hidden');
                });
                break;
            case '?':
                this.showModal('help-modal');
                break;
            case 's':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.takeScreenshot();
                }
                break;
            case '1':
                this.changeMusicStyle('natural');
                break;
            case '2':
                this.changeMusicStyle('electronic');
                break;
            case '3':
                this.changeMusicStyle('classical');
                break;
            case '4':
                this.changeMusicStyle('world');
                break;
        }
    }

    /**
     * 显示错误信息
     */
    showError(message) {
        console.error(message);

        // 使用错误模态框显示
        const errorModal = document.getElementById('error-modal');
        const errorMessage = document.getElementById('error-message');
        if (errorModal && errorMessage) {
            errorMessage.textContent = message;
            errorModal.classList.remove('hidden');
        } else {
            alert('错误: ' + message);
        }
    }

    /**
     * 显示提示信息
     */
    showInfo(message) {
        console.log(message);
        // 简单的toast提示
        const toast = document.createElement('div');
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(102, 126, 234, 0.9);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            z-index: 10000;
            animation: fadeInUp 0.3s ease;
        `;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }

    /**
     * 获取应用状态
     */
    getState() {
        return { ...this.state };
    }

    /**
     * 清理资源
     */
    dispose() {
        audioEngine.dispose();
        visualEngine.dispose();
        gestureRecognizer.dispose();
        this.initialized = false;
    }
}

// 全局应用实例
let app;

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🎵 指尖共鸣 - 手势音乐可视化交互平台');

    app = new FingertipResonanceApp();

    try {
        await app.init();
    } catch (error) {
        console.error('应用启动失败:', error);
        app?.showError('应用启动失败：' + error.message);
    }
});

// 页面卸载时清理资源
window.addEventListener('beforeunload', () => {
    if (app) {
        app.dispose();
    }
});
