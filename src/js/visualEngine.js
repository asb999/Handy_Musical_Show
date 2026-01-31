/**
 * 指尖共鸣 - 视觉特效引擎
 * 使用 Canvas API 实现实时视觉特效
 */

class VisualEngine {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.initialized = false;
        this.animationId = null;

        // 画布尺寸
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        // 当前特效状态
        this.currentEffect = null;
        this.intensity = 0.7; // 0-1
        this.particles = [];
        this.shapes = [];

        // 特效配置
        this.effects = {
            open_palm: {
                name: '柔光弥漫',
                type: 'glow',
                colors: ['#FF9A8B', '#FF6A88', '#FF99AC'],
                bgColor: 'rgba(15, 15, 26, 0.03)'
            },
            fist: {
                name: '星空凝聚',
                type: 'stars',
                colors: ['#1a1a2e', '#16213e', '#0f3460'],
                bgColor: 'rgba(15, 15, 26, 0.05)'
            },
            point: {
                name: '光束射线',
                type: 'beams',
                colors: ['#00D9FF', '#00FFFF', '#00B4D8'],
                bgColor: 'rgba(15, 15, 26, 0.02)'
            },
            peace: {
                name: '双重光轨',
                type: 'dual-track',
                colors: ['#FDC830', '#F37335', '#FDC830'],
                bgColor: 'rgba(15, 15, 26, 0.03)'
            },
            heart: {
                name: '爱心粒子',
                type: 'hearts',
                colors: ['#FF6B9D', '#FF8E9E', '#FFB6C1'],
                bgColor: 'rgba(15, 15, 26, 0.03)'
            },
            clap: {
                name: '涟漪扩散',
                type: 'ripples',
                colors: ['#E0FFFF', '#B0E0E6', '#87CEEB'],
                bgColor: 'rgba(15, 15, 26, 0.02)'
            },
            wave: {
                name: '波浪流动',
                type: 'waves',
                colors: ['#4FACFE', '#00F2FE', '#43E97B'],
                bgColor: 'rgba(15, 15, 26, 0.02)'
            },
            circle: {
                name: '螺旋图案',
                type: 'spiral',
                colors: ['#667eea', '#764ba2', '#f093fb'],
                bgColor: 'rgba(15, 15, 26, 0.03)'
            },
            thumbs_up: {
                name: '星星闪烁',
                type: 'sparkle',
                colors: ['#FFD700', '#FFA500', '#FFEC8B'],
                bgColor: 'rgba(15, 15, 26, 0.02)'
            }
        };

        // 默认特效
        this.defaultEffect = {
            name: '默认',
            type: 'ambient',
            colors: ['#2C3E50', '#3498DB', '#1ABC9C'],
            bgColor: 'rgba(15, 15, 26, 0.01)'
        };
    }

    /**
     * 初始化视觉引擎
     */
    init(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            console.error(`Canvas元素未找到: ${canvasId}`);
            return false;
        }

        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        this.setupEventListeners();

        this.initialized = true;
        this.startAnimation();

        console.log('✓ 视觉引擎初始化成功');
        return true;
    }

    /**
     * 设置画布尺寸
     */
    resizeCanvas() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    /**
     * 设置事件监听
     */
    setupEventListeners() {
        window.addEventListener('resize', () => {
            this.resizeCanvas();
        });
    }

    /**
     * 开始动画循环
     */
    startAnimation() {
        const animate = () => {
            this.render();
            this.animationId = requestAnimationFrame(animate);
        };
        animate();
    }

    /**
     * 停止动画
     */
    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    /**
     * 设置特效强度
     */
    setIntensity(value) {
        // value: 0-100
        this.intensity = value / 100;
    }

    /**
     * 切换特效
     */
    setEffect(gesture) {
        const effect = this.effects[gesture];
        if (effect) {
            this.currentEffect = effect;
            // 清除之前的粒子和形状
            this.particles = [];
            this.shapes = [];
            return effect.name;
        }
        return null;
    }

    /**
     * 主渲染函数
     */
    render() {
        if (!this.initialized) return;

        // 清空画布（带拖尾效果）
        const effect = this.currentEffect || this.defaultEffect;
        this.ctx.fillStyle = effect.bgColor;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // 渲染当前特效
        if (this.currentEffect) {
            this.renderEffect(this.currentEffect);
        } else {
            this.renderDefault();
        }

        // 更新和渲染粒子
        this.updateParticles();
        this.renderParticles();

        // 更新和渲染形状
        this.updateShapes();
        this.renderShapes();
    }

    /**
     * 渲染特定特效
     */
    renderEffect(effect) {
        switch (effect.type) {
            case 'glow':
                this.renderGlow(effect);
                break;
            case 'stars':
                this.renderStars(effect);
                break;
            case 'beams':
                this.renderBeams(effect);
                break;
            case 'dual-track':
                this.renderDualTrack(effect);
                break;
            case 'hearts':
                this.renderHearts(effect);
                break;
            case 'ripples':
                this.renderRipples(effect);
                break;
            case 'waves':
                this.renderWaves(effect);
                break;
            case 'spiral':
                this.renderSpiral(effect);
                break;
            case 'sparkle':
                this.renderSparkle(effect);
                break;
            default:
                this.renderDefault();
        }
    }

    /**
     * 柔光弥漫特效
     */
    renderGlow(effect) {
        const time = Date.now() * 0.001;
        const centerX = this.width / 2;
        const centerY = this.height / 2;

        // 创建多层渐变光晕
        for (let i = 0; i < 3; i++) {
            const radius = (this.width / 3) * (1 + i * 0.3) + Math.sin(time + i) * 50;
            const gradient = this.ctx.createRadialGradient(
                centerX, centerY, 0,
                centerX, centerY, radius
            );

            const color = effect.colors[i % effect.colors.length];
            gradient.addColorStop(0, this.hexToRgba(color, 0.1 * this.intensity));
            gradient.addColorStop(0.5, this.hexToRgba(color, 0.05 * this.intensity));
            gradient.addColorStop(1, 'transparent');

            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, 0, this.width, this.height);
        }

        // 添加随机花瓣粒子
        if (Math.random() < 0.1 * this.intensity) {
            this.addParticle('petal', {
                x: centerX + (Math.random() - 0.5) * 200,
                y: centerY + (Math.random() - 0.5) * 200,
                vx: (Math.random() - 0.5) * 2,
                vy: -Math.random() * 2 - 1,
                size: Math.random() * 10 + 5,
                color: effect.colors[Math.floor(Math.random() * effect.colors.length)],
                life: 1,
                decay: 0.005
            });
        }
    }

    /**
     * 星空凝聚特效
     */
    renderStars(effect) {
        const time = Date.now() * 0.001;

        // 中心黑洞效果
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const gradient = this.ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, 200
        );
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
        gradient.addColorStop(0.5, this.hexToRgba('#1a1a2e', 0.3));
        gradient.addColorStop(1, 'transparent');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // 添加星星粒子
        if (Math.random() < 0.15 * this.intensity) {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 300 + 100;
            this.addParticle('star', {
                x: centerX + Math.cos(angle) * distance,
                y: centerY + Math.sin(angle) * distance,
                vx: -Math.cos(angle) * 2,
                vy: -Math.sin(angle) * 2,
                size: Math.random() * 3 + 1,
                color: '#FFFFFF',
                life: 1,
                decay: 0.01
            });
        }
    }

    /**
     * 光束射线特效
     */
    renderBeams(effect) {
        const time = Date.now() * 0.001;
        const centerX = this.width / 2;
        const centerY = this.height / 2;

        // 从中心发射光束
        const numBeams = 8;
        for (let i = 0; i < numBeams; i++) {
            const angle = (i / numBeams) * Math.PI * 2 + time * 0.5;
            const beamLength = this.width * 0.6;

            const gradient = this.ctx.createLinearGradient(
                centerX, centerY,
                centerX + Math.cos(angle) * beamLength,
                centerY + Math.sin(angle) * beamLength
            );

            const color = effect.colors[i % effect.colors.length];
            gradient.addColorStop(0, this.hexToRgba(color, 0.4 * this.intensity));
            gradient.addColorStop(1, 'transparent');

            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = 20 + Math.sin(time * 2 + i) * 10;
            this.ctx.lineCap = 'round';
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.lineTo(
                centerX + Math.cos(angle) * beamLength,
                centerY + Math.sin(angle) * beamLength
            );
            this.ctx.stroke();
        }
    }

    /**
     * 双重光轨特效
     */
    renderDualTrack(effect) {
        const time = Date.now() * 0.001;
        const amplitude = this.height * 0.3 * this.intensity;

        for (let track = 0; track < 2; track++) {
            this.ctx.beginPath();
            const color = effect.colors[track % effect.colors.length];
            this.ctx.strokeStyle = this.hexToRgba(color, 0.6 * this.intensity);
            this.ctx.lineWidth = 4;

            for (let x = 0; x < this.width; x += 5) {
                const y = this.height / 2 +
                    Math.sin(x * 0.01 + time * 2 + track * Math.PI) * amplitude +
                    Math.cos(x * 0.02 + time) * amplitude * 0.5;

                if (x === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }
            this.ctx.stroke();
        }
    }

    /**
     * 爱心粒子特效
     */
    renderHearts(effect) {
        const time = Date.now() * 0.001;
        const centerX = this.width / 2;
        const centerY = this.height / 2;

        // 中心发光爱心
        const heartSize = 50 + Math.sin(time * 2) * 10 * this.intensity;
        this.ctx.fillStyle = this.hexToRgba(effect.colors[0], 0.2 * this.intensity);
        this.drawHeart(centerX, centerY, heartSize);

        // 添加漂浮爱心粒子
        if (Math.random() < 0.08 * this.intensity) {
            this.addParticle('heart', {
                x: centerX + (Math.random() - 0.5) * 100,
                y: centerY + (Math.random() - 0.5) * 100,
                vx: (Math.random() - 0.5) * 1,
                vy: -Math.random() * 1.5 - 0.5,
                size: Math.random() * 20 + 10,
                color: effect.colors[Math.floor(Math.random() * effect.colors.length)],
                life: 1,
                decay: 0.008
            });
        }
    }

    /**
     * 涟漪扩散特效
     */
    renderRipples(effect) {
        const time = Date.now() * 0.001;
        const centerX = this.width / 2;
        const centerY = this.height / 2;

        // 绘制同心圆涟漪
        for (let i = 0; i < 5; i++) {
            const radius = ((time * 100 + i * 80) % 400) * this.intensity;
            const opacity = (1 - radius / 400) * 0.5 * this.intensity;

            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.strokeStyle = this.hexToRgba(effect.colors[0], opacity);
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
        }
    }

    /**
     * 波浪流动特效
     */
    renderWaves(effect) {
        const time = Date.now() * 0.001;
        const numWaves = 5;

        for (let w = 0; w < numWaves; w++) {
            this.ctx.beginPath();
            const color = effect.colors[w % effect.colors.length];
            this.ctx.fillStyle = this.hexToRgba(color, 0.1 * this.intensity);

            this.ctx.moveTo(0, this.height);
            for (let x = 0; x <= this.width; x += 10) {
                const y = this.height / 2 +
                    Math.sin(x * 0.01 + time * 2 + w * 0.5) * 50 * this.intensity +
                    Math.cos(x * 0.02 + time) * 30 * this.intensity +
                    w * 40;
                this.ctx.lineTo(x, y);
            }
            this.ctx.lineTo(this.width, this.height);
            this.ctx.closePath();
            this.ctx.fill();
        }
    }

    /**
     * 螺旋图案特效
     */
    renderSpiral(effect) {
        const time = Date.now() * 0.001;
        const centerX = this.width / 2;
        const centerY = this.height / 2;

        // 绘制螺旋
        const numArms = 3;
        for (let arm = 0; arm < numArms; arm++) {
            this.ctx.beginPath();
            const color = effect.colors[arm % effect.colors.length];
            this.ctx.strokeStyle = this.hexToRgba(color, 0.5 * this.intensity);
            this.ctx.lineWidth = 3;

            for (let i = 0; i < 200; i++) {
                const angle = i * 0.1 + time + (arm / numArms) * Math.PI * 2;
                const radius = i * 2 * this.intensity;
                const x = centerX + Math.cos(angle) * radius;
                const y = centerY + Math.sin(angle) * radius;

                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }
            this.ctx.stroke();
        }
    }

    /**
     * 星星闪烁特效
     */
    renderSparkle(effect) {
        const time = Date.now() * 0.001;

        // 添加闪烁星星
        if (Math.random() < 0.1 * this.intensity) {
            this.addParticle('sparkle', {
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                vx: 0,
                vy: 0,
                size: Math.random() * 15 + 5,
                color: effect.colors[Math.floor(Math.random() * effect.colors.length)],
                life: 1,
                decay: 0.02
            });
        }
    }

    /**
     * 默认特效
     */
    renderDefault() {
        const time = Date.now() * 0.001;
        const colors = this.defaultEffect.colors;

        // 绘制背景渐变
        const gradient = this.ctx.createLinearGradient(0, 0, this.width, this.height);
        gradient.addColorStop(0, this.hexToRgba(colors[0], 0.1));
        gradient.addColorStop(0.5, this.hexToRgba(colors[1], 0.05));
        gradient.addColorStop(1, this.hexToRgba(colors[2], 0.1));

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    /**
     * 添加粒子
     */
    addParticle(type, properties) {
        this.particles.push({
            type,
            ...properties
        });
    }

    /**
     * 更新粒子
     */
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    /**
     * 渲染粒子
     */
    renderParticles() {
        this.particles.forEach(p => {
            this.ctx.save();
            this.ctx.globalAlpha = p.life * this.intensity;

            switch (p.type) {
                case 'petal':
                    this.drawPetal(p);
                    break;
                case 'star':
                    this.drawStar(p);
                    break;
                case 'heart':
                    this.drawParticleHeart(p);
                    break;
                case 'sparkle':
                    this.drawSparkle(p);
                    break;
                default:
                    this.drawDefaultParticle(p);
            }

            this.ctx.restore();
        });
    }

    /**
     * 绘制花瓣粒子
     */
    drawPetal(p) {
        this.ctx.fillStyle = this.hexToRgba(p.color, p.life);
        this.ctx.beginPath();
        this.ctx.ellipse(p.x, p.y, p.size, p.size / 2, p.life * Math.PI, 0, Math.PI * 2);
        this.ctx.fill();
    }

    /**
     * 绘制星星粒子
     */
    drawStar(p) {
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const x = p.x + Math.cos(angle) * p.size;
            const y = p.y + Math.sin(angle) * p.size;
            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        this.ctx.closePath();
        this.ctx.fill();
    }

    /**
     * 绘制爱心粒子
     */
    drawParticleHeart(p) {
        this.drawHeart(p.x, p.y, p.size);
    }

    /**
     * 绘制闪烁粒子
     */
    drawSparkle(p) {
        const size = p.size * (1 + Math.sin(Date.now() * 0.01) * 0.3);
        const gradient = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size);
        gradient.addColorStop(0, this.hexToRgba(p.color, p.life));
        gradient.addColorStop(1, 'transparent');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(p.x - size, p.y - size, size * 2, size * 2);
    }

    /**
     * 绘制默认粒子
     */
    drawDefaultParticle(p) {
        this.ctx.fillStyle = this.hexToRgba(p.color, p.life);
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
    }

    /**
     * 绘制爱心形状
     */
    drawHeart(x, y, size) {
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.beginPath();
        this.ctx.moveTo(0, size / 4);
        this.ctx.bezierCurveTo(size / 2, -size / 2, size, size / 4, 0, size);
        this.ctx.bezierCurveTo(-size, size / 4, -size / 2, -size / 2, 0, size / 4);
        this.ctx.fill();
        this.ctx.restore();
    }

    /**
     * 更新形状
     */
    updateShapes() {
        // 预留给复杂形状动画使用
    }

    /**
     * 渲染形状
     */
    renderShapes() {
        // 预留给复杂形状渲染使用
    }

    /**
     * 清除特效
     */
    clearEffect() {
        this.currentEffect = null;
        this.particles = [];
        this.shapes = [];
    }

    /**
     * 辅助函数：十六进制颜色转RGBA
     */
    hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    /**
     * 获取当前特效信息
     */
    getCurrentEffect() {
        return this.currentEffect || this.defaultEffect;
    }

    /**
     * 清理资源
     */
    dispose() {
        this.stopAnimation();
        this.particles = [];
        this.shapes = [];
        this.initialized = false;
    }
}

// 导出单例
const visualEngine = new VisualEngine();
