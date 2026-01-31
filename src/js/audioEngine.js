/**
 * 指尖共鸣 - 音频引擎
 * 使用 Tone.js 实现实时音频合成
 */

class AudioEngine {
    constructor() {
        this.initialized = false;
        this.masterVolume = -6; // dB
        this.currentStyle = 'natural';
        this.isPlaying = false;
        this.currentSynth = null;
        this.activeNotes = new Map(); // 跟踪当前播放的音符

        // 音乐风格配置
        this.styles = {
            natural: {
                name: '自然音韵',
                oscillator: { type: 'sine' },
                envelope: { attack: 0.5, decay: 0.3, sustain: 0.4, release: 2 },
                effects: ['reverb', 'delay'],
                scale: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5']
            },
            electronic: {
                name: '电子合成',
                oscillator: { type: 'sawtooth' },
                envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.5 },
                effects: ['delay', 'distortion'],
                scale: ['C3', 'Eb3', 'F3', 'G3', 'Bb3', 'C4', 'Eb4', 'F4']
            },
            classical: {
                name: '古典和弦',
                oscillator: { type: 'triangle' },
                envelope: { attack: 0.1, decay: 0.1, sustain: 0.8, release: 1 },
                effects: ['reverb'],
                scale: ['C4', 'E4', 'G4', 'B4', 'C5', 'E5', 'G5', 'B5']
            },
            world: {
                name: '世界音乐',
                oscillator: { type: 'sine' },
                envelope: { attack: 0.3, decay: 0.2, sustain: 0.5, release: 1.5 },
                effects: ['reverb', 'tremolo'],
                scale: ['C4', 'D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5']
            }
        };

        // 手势音频映射配置
        this.gestureSounds = {
            open_palm: {
                type: 'chord',
                notes: ['C4', 'E4', 'G4'],
                duration: '2n',
                description: '柔和C大调和弦'
            },
            fist: {
                type: 'ambient',
                notes: ['C3'],
                duration: '1n',
                description: '低音氛围音'
            },
            point: {
                type: 'single',
                notes: ['E5'],
                duration: '4n',
                description: '清脆高音'
            },
            peace: {
                type: 'dual',
                notes: ['G4', 'B4'],
                duration: '4n',
                description: '双音和声'
            },
            heart: {
                type: 'chord',
                notes: ['F4', 'A4', 'C5'],
                duration: '2n',
                description: '温馨和弦'
            },
            clap: {
                type: 'percussion',
                notes: ['C4'],
                duration: '8n',
                description: '节奏打击'
            },
            wave: {
                type: 'glissando',
                notes: ['C4', 'E4', 'G4', 'C5'],
                duration: '4n',
                description: '滑音效果'
            },
            circle: {
                type: 'arpeggio',
                notes: ['C4', 'E4', 'G4', 'C5'],
                duration: '8n',
                description: '琶音'
            },
            thumbs_up: {
                type: 'sparkle',
                notes: ['C5', 'E5', 'G5', 'C6'],
                duration: '8n',
                description: '闪烁音效'
            }
        };
    }

    /**
     * 初始化音频引擎
     */
    async init() {
        if (this.initialized) return;

        try {
            // 启动 Tone.js 音频上下文
            await Tone.start();

            // 创建主音量控制
            this.masterGain = new Tone.Gain(this.masterVolume, 'decibels').toDestination();

            // 创建效果器链
            this.createEffects();

            // 创建主合成器
            this.createSynth();

            this.initialized = true;
            console.log('✓ 音频引擎初始化成功');

        } catch (error) {
            console.error('✗ 音频引擎初始化失败:', error);
            throw error;
        }
    }

    /**
     * 创建音频效果器
     */
    createEffects() {
        // 混响效果
        this.reverb = new Tone.Reverb({
            decay: 3,
            wet: 0.3
        }).connect(this.masterGain);

        // 延迟效果
        this.delay = new Tone.FeedbackDelay({
            delayTime: '8n',
            feedback: 0.3,
            wet: 0.2
        }).connect(this.reverb);

        // 失真效果（用于电子风格）
        this.distortion = new Tone.Distortion({
            distortion: 0.4,
            wet: 0.3
        }).connect(this.reverb);

        // 颤音效果（用于世界音乐）
        this.tremolo = new Tone.Tremolo({
            frequency: 5,
            depth: 0.3,
            wet: 0.3
        }).connect(this.reverb);

        // 主效果发送
        this.mainEffect = this.delay;
    }

    /**
     * 创建合成器
     */
    createSynth() {
        const style = this.styles[this.currentStyle];

        // 创建复音合成器
        this.synth = new Tone.PolySynth(Tone.Synth, {
            oscillator: style.oscillator,
            envelope: style.envelope
        }).connect(this.mainEffect);

        // 设置最大复音数
        this.synth.maxPolyphony = 8;

        this.currentSynth = this.synth;
    }

    /**
     * 切换音乐风格
     */
    async setStyle(styleName) {
        if (!this.styles[styleName]) {
            console.warn(`未知的音乐风格: ${styleName}`);
            return;
        }

        this.currentStyle = styleName;

        // 停止当前所有声音
        this.stopAll();

        // 重新创建合成器
        this.createSynth();

        // 更新效果器
        this.updateEffects();

        console.log(`✓ 切换到音乐风格: ${this.styles[styleName].name}`);
    }

    /**
     * 更新效果器配置
     */
    updateEffects() {
        const style = this.styles[this.currentStyle];

        // 重置所有效果
        this.reverb.wet.value = 0;
        this.delay.wet.value = 0;
        this.distortion.wet.value = 0;
        this.tremolo.wet.value = 0;

        // 根据风格启用效果
        if (style.effects.includes('reverb')) {
            this.reverb.wet.value = 0.3;
        }
        if (style.effects.includes('delay')) {
            this.delay.wet.value = 0.2;
        }
        if (style.effects.includes('distortion')) {
            this.distortion.wet.value = 0.3;
            this.mainEffect = this.distortion;
        } else if (style.effects.includes('tremolo')) {
            this.tremolo.wet.value = 0.3;
            this.mainEffect = this.tremolo;
        } else {
            this.mainEffect = this.delay;
        }

        // 重新连接合成器
        this.synth.disconnect();
        this.synth.connect(this.mainEffect);
    }

    /**
     * 播放手势对应的音效
     */
    playGestureSound(gesture) {
        if (!this.initialized) return;

        const soundConfig = this.gestureSounds[gesture];
        if (!soundConfig) {
            console.warn(`未定义的手势音效: ${gesture}`);
            return;
        }

        // 停止该手势之前的音效
        this.stopGestureSound(gesture);

        // 根据类型播放音效
        switch (soundConfig.type) {
            case 'chord':
                this.playChord(soundConfig.notes, soundConfig.duration, gesture);
                break;
            case 'single':
                this.playSingle(soundConfig.notes[0], soundConfig.duration, gesture);
                break;
            case 'dual':
                this.playDual(soundConfig.notes, soundConfig.duration, gesture);
                break;
            case 'ambient':
                this.playAmbient(soundConfig.notes[0], soundConfig.duration, gesture);
                break;
            case 'percussion':
                this.playPercussion(soundConfig.notes[0], gesture);
                break;
            case 'glissando':
                this.playGlissando(soundConfig.notes, soundConfig.duration, gesture);
                break;
            case 'arpeggio':
                this.playArpeggio(soundConfig.notes, soundConfig.duration, gesture);
                break;
            case 'sparkle':
                this.playSparkle(soundConfig.notes, soundConfig.duration, gesture);
                break;
            default:
                this.playChord(soundConfig.notes, soundConfig.duration, gesture);
        }

        return soundConfig.description;
    }

    /**
     * 播放和弦
     */
    playChord(notes, duration, gestureId) {
        const now = Tone.now();
        this.synth.triggerAttackRelease(notes, duration, now);
        this.activeNotes.set(gestureId, { notes, duration, startTime: now });
    }

    /**
     * 播放单音
     */
    playSingle(note, duration, gestureId) {
        const now = Tone.now();
        this.synth.triggerAttackRelease(note, duration, now);
        this.activeNotes.set(gestureId, { notes: [note], duration, startTime: now });
    }

    /**
     * 播放双音
     */
    playDual(notes, duration, gestureId) {
        const now = Tone.now();
        this.synth.triggerAttackRelease(notes, duration, now);
        this.activeNotes.set(gestureId, { notes, duration, startTime: now });
    }

    /**
     * 播放氛围音
     */
    playAmbient(note, duration, gestureId) {
        const now = Tone.now();

        // 使用更长的延音
        const ambientDuration = duration + 'n';
        this.synth.triggerAttackRelease(note, ambientDuration, now, 0.3);

        this.activeNotes.set(gestureId, { notes: [note], duration: ambientDuration, startTime: now });
    }

    /**
     * 播放打击音效
     */
    playPercussion(note, gestureId) {
        const now = Tone.now();
        const duration = '32n'; // 短促

        // 使用更高的音量和快速衰减
        this.synth.triggerAttackRelease(note, duration, now, 0.5);
        this.activeNotes.set(gestureId, { notes: [note], duration, startTime: now });
    }

    /**
     * 播放滑音
     */
    playGlissando(notes, duration, gestureId) {
        const now = Tone.now();
        const timeStep = 0.1; // 每个音符之间的时间间隔

        notes.forEach((note, index) => {
            this.synth.triggerAttackRelease(note, duration, now + (index * timeStep), 0.3);
        });

        this.activeNotes.set(gestureId, {
            notes,
            duration,
            startTime: now,
            endTime: now + (notes.length * timeStep)
        });
    }

    /**
     * 播放琶音
     */
    playArpeggio(notes, duration, gestureId) {
        const now = Tone.now();
        const timeStep = 0.15;

        notes.forEach((note, index) => {
            this.synth.triggerAttackRelease(note, duration, now + (index * timeStep));
        });

        this.activeNotes.set(gestureId, {
            notes,
            duration,
            startTime: now,
            endTime: now + (notes.length * timeStep)
        });
    }

    /**
     * 播放闪烁音效
     */
    playSparkle(notes, duration, gestureId) {
        const now = Tone.now();
        const timeStep = 0.08;

        // 随机顺序播放
        const shuffledNotes = [...notes].sort(() => Math.random() - 0.5);

        shuffledNotes.forEach((note, index) => {
            this.synth.triggerAttackRelease(note, duration, now + (index * timeStep), 0.2);
        });

        this.activeNotes.set(gestureId, {
            notes: shuffledNotes,
            duration,
            startTime: now,
            endTime: now + (shuffledNotes.length * timeStep)
        });
    }

    /**
     * 停止特定手势的音效
     */
    stopGestureSound(gestureId) {
        if (this.activeNotes.has(gestureId)) {
            const noteInfo = this.activeNotes.get(gestureId);
            this.synth.releaseAll(noteInfo.notes, Tone.now());
            this.activeNotes.delete(gestureId);
        }
    }

    /**
     * 停止所有音效
     */
    stopAll() {
        this.synth.releaseAll();
        this.activeNotes.clear();
    }

    /**
     * 设置主音量
     */
    setVolume(value) {
        // value: 0-100
        const db = Tone.gainToDb(value / 100);
        this.masterGain.gain.rampTo(db, 0.1);
    }

    /**
     * 获取当前风格信息
     */
    getCurrentStyle() {
        return {
            key: this.currentStyle,
            ...this.styles[this.currentStyle]
        };
    }

    /**
     * 获取所有可用风格
     */
    getAllStyles() {
        return Object.keys(this.styles).map(key => ({
            key,
            ...this.styles[key]
        }));
    }

    /**
     * 获取手势音效描述
     */
    getGestureSoundDescription(gesture) {
        const soundConfig = this.gestureSounds[gesture];
        return soundConfig ? soundConfig.description : '未知音效';
    }

    /**
     * 基于手势幅度调整音量
     */
    adjustVolumeByGesture(intensity) {
        // intensity: 0-1
        const volume = this.masterGain.gain.value * (0.5 + intensity * 0.5);
        this.masterGain.gain.rampTo(volume, 0.05);
    }

    /**
     * 测试音频（用于调试）
     */
    async test() {
        if (!this.initialized) {
            await this.init();
        }

        console.log('开始音频测试...');

        const testNotes = ['C4', 'E4', 'G4', 'C5'];
        for (let i = 0; i < testNotes.length; i++) {
            setTimeout(() => {
                this.synth.triggerAttackRelease(testNotes[i], '4n');
            }, i * 200);
        }
    }

    /**
     * 清理资源
     */
    dispose() {
        if (this.synth) {
            this.synth.dispose();
        }
        if (this.reverb) {
            this.reverb.dispose();
        }
        if (this.delay) {
            this.delay.dispose();
        }
        if (this.distortion) {
            this.distortion.dispose();
        }
        if (this.tremolo) {
            this.tremolo.dispose();
        }
        if (this.masterGain) {
            this.masterGain.dispose();
        }

        this.initialized = false;
        this.activeNotes.clear();
    }
}

// 导出单例
const audioEngine = new AudioEngine();
