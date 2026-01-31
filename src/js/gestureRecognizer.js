/**
 * 指尖共鸣 - 手势识别器
 * 使用 MediaPipe Hands 实现手势识别
 * 使用原生 getUserMedia API 获取摄像头
 */

class GestureRecognizer {
    constructor() {
        this.initialized = false;
        this.hands = null;
        this.videoElement = null;
        this.canvasElement = null;
        this.canvasCtx = null;
        this.stream = null;
        this.processingFrame = false;

        // 手势识别状态
        this.currentGesture = null;
        this.previousGesture = null;
        this.gestureHistory = [];
        this.gestureConfidence = 0;
        this.gestureStartTime = 0;

        // 手势历史配置
        this.maxHistoryLength = 10;
        this.gestureStabilityThreshold = 5; // 连续识别次数阈值

        // 动态手势检测
        this.handPositions = [];
        this.prevHandPosition = null;
        this.dynamicGestureTimeout = null;

        // 回调函数
        this.onGestureDetected = null;

        // 手势图标映射
        this.gestureIcons = {
            open_palm: '👋',
            fist: '✊',
            point: '☝️',
            peace: '✌️',
            heart: '🤟',
            clap: '👏',
            wave: '🌊',
            circle: '🔄',
            thumbs_up: '👍',
            unknown: '❓'
        };

        // 手势名称映射
        this.gestureNames = {
            open_palm: '张开手掌',
            fist: '握拳',
            point: '食指指向',
            peace: '剪刀手',
            heart: '爱心手势',
            clap: '拍手',
            wave: '挥手',
            circle: '画圆',
            thumbs_up: '点赞',
            unknown: '等待手势...'
        };
    }

    /**
     * 初始化手势识别器
     */
    async init(videoElementId, canvasElementId) {
        try {
            this.videoElement = document.getElementById(videoElementId);
            this.canvasElement = document.getElementById(canvasElementId);

            if (!this.videoElement || !this.canvasElement) {
                throw new Error('Video or canvas element not found');
            }

            this.canvasCtx = this.canvasElement.getContext('2d');

            // 设置画布尺寸
            this.canvasElement.width = 640;
            this.canvasElement.height = 480;

            // 等待 MediaPipe Hands 加载
            this.waitForMediaPipe();

            this.initialized = true;
            console.log('✓ 手势识别器初始化成功');

            return true;

        } catch (error) {
            console.error('✗ 手势识别器初始化失败:', error);
            throw error;
        }
    }

    /**
     * 等待 MediaPipe Hands 加载
     */
    waitForMediaPipe() {
        const checkInterval = setInterval(() => {
            if (typeof Hands !== 'undefined' && typeof drawConnectors !== 'undefined' && typeof drawLandmarks !== 'undefined') {
                clearInterval(checkInterval);
                this.initializeMediaPipe();
            }
        }, 100);

        // 超时保护
        setTimeout(() => {
            clearInterval(checkInterval);
            if (!this.hands) {
                console.warn('MediaPipe 加载超时，将使用备用方案');
                // 这里可以实现一个简化版的手势识别
            }
        }, 10000);
    }

    /**
     * 初始化 MediaPipe Hands
     */
    initializeMediaPipe() {
        try {
            this.hands = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });

            // 配置 Hands
            this.hands.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.7,
                minTrackingConfidence: 0.5
            });

            // 设置结果回调
            this.hands.onResults((results) => this.onResults(results));

            console.log('✓ MediaPipe Hands 初始化成功');
        } catch (error) {
            console.error('MediaPipe Hands 初始化失败:', error);
        }
    }

    /**
     * 启动摄像头
     */
    async start() {
        if (!this.initialized) {
            throw new Error('GestureRecognizer not initialized');
        }

        try {
            // 使用原生 getUserMedia API
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                },
                audio: false
            });

            this.videoElement.srcObject = this.stream;

            // 等待视频准备好
            await new Promise((resolve) => {
                this.videoElement.onloadedmetadata = () => {
                    this.videoElement.play();
                    resolve();
                };
            });

            // 开始处理视频帧
            this.startProcessing();

            console.log('✓ 摄像头已启动');

        } catch (error) {
            console.error('✗ 摄像头启动失败:', error);
            throw new Error(
                error.name === 'NotAllowedError'
                    ? '请允许摄像头访问权限'
                    : error.name === 'NotFoundError'
                    ? '未找到摄像头设备'
                    : '无法启动摄像头: ' + error.message
            );
        }
    }

    /**
     * 开始处理视频帧
     */
    startProcessing() {
        const processFrame = async () => {
            if (this.videoElement.readyState >= 2 && this.hands && !this.processingFrame) {
                this.processingFrame = true;
                try {
                    await this.hands.send({ image: this.videoElement });
                } catch (error) {
                    console.error('处理帧失败:', error);
                }
                this.processingFrame = false;
            }
            requestAnimationFrame(processFrame);
        };
        processFrame();
    }

    /**
     * 停止摄像头
     */
    stop() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
            console.log('✓ 摄像头已停止');
        }
    }

    /**
     * 处理识别结果
     */
    onResults(results) {
        // 清空画布
        this.canvasCtx.save();
        this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);

        // 绘制手部骨架
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            for (const landmarks of results.multiHandLandmarks) {
                // 绘制手部连接线
                drawConnectors(this.canvasCtx, landmarks, HAND_CONNECTIONS, {
                    color: '#667eea',
                    lineWidth: 3
                });

                // 绘制手部关键点
                drawLandmarks(this.canvasCtx, landmarks, {
                    color: '#f093fb',
                    lineWidth: 1,
                    radius: 4
                });

                // 识别手势
                this.detectGesture(landmarks);
            }
        } else {
            // 没有检测到手
            this.handleNoHandDetected();
        }

        this.canvasCtx.restore();
    }

    /**
     * 检测手势
     */
    detectGesture(landmarks) {
        const gesture = this.classifyGesture(landmarks);
        const confidence = this.calculateConfidence(landmarks);

        // 添加到历史记录
        this.gestureHistory.push(gesture);
        if (this.gestureHistory.length > this.maxHistoryLength) {
            this.gestureHistory.shift();
        }

        // 检查手势稳定性
        if (this.isGestureStable(gesture)) {
            // 手势稳定，触发回调
            if (gesture !== this.currentGesture) {
                this.previousGesture = this.currentGesture;
                this.currentGesture = gesture;
                this.gestureConfidence = confidence;
                this.gestureStartTime = Date.now();

                // 触发手势检测回调
                if (this.onGestureDetected) {
                    this.onGestureDetected({
                        gesture,
                        confidence,
                        landmarks
                    });
                }
            }
        }

        // 检测动态手势
        this.detectDynamicGesture(landmarks);
    }

    /**
     * 分类手势
     */
    classifyGesture(landmarks) {
        // 获取手指状态
        const fingerStates = this.getFingerStates(landmarks);

        // 识别各种手势
        if (this.isOpenPalm(fingerStates)) {
            return 'open_palm';
        }
        if (this.isFist(fingerStates)) {
            return 'fist';
        }
        if (this.isPointing(fingerStates)) {
            return 'point';
        }
        if (this.isPeaceSign(fingerStates)) {
            return 'peace';
        }
        if (this.isHeartGesture(landmarks, fingerStates)) {
            return 'heart';
        }
        if (this.isThumbsUp(landmarks, fingerStates)) {
            return 'thumbs_up';
        }

        return 'unknown';
    }

    /**
     * 获取手指状态
     */
    getFingerStates(landmarks) {
        return {
            thumb: this.isFingerExtended(landmarks, 'thumb'),
            index: this.isFingerExtended(landmarks, 'index'),
            middle: this.isFingerExtended(landmarks, 'middle'),
            ring: this.isFingerExtended(landmarks, 'ring'),
            pinky: this.isFingerExtended(landmarks, 'pinky')
        };
    }

    /**
     * 判断手指是否伸展
     */
    isFingerExtended(landmarks, fingerName) {
        const fingerIndices = {
            thumb: [1, 2, 3, 4],
            index: [5, 6, 7, 8],
            middle: [9, 10, 11, 12],
            ring: [13, 14, 15, 16],
            pinky: [17, 18, 19, 20]
        };

        const indices = fingerIndices[fingerName];
        if (!indices) return false;

        // 对于拇指，特殊判断
        if (fingerName === 'thumb') {
            const thumbTip = landmarks[4];
            const thumbIp = landmarks[3];
            const thumbMcp = landmarks[2];
            const indexMcp = landmarks[5];

            // 拇指尖与拇指关节的距离
            const thumbLength = this.distance(thumbTip, thumbMcp);
            // 拇指尖与食指根部的距离
            const distanceToIndex = this.distance(thumbTip, indexMcp);

            return thumbLength > distanceToIndex * 0.6;
        }

        // 其他手指：指尖与掌心的距离 > 指根与掌心的距离
        const fingerTip = landmarks[indices[3]];
        const fingerPip = landmarks[indices[1]];
        const fingerMcp = landmarks[indices[0]];
        const wrist = landmarks[0];

        const tipToWrist = this.distance(fingerTip, wrist);
        const mcpToWrist = this.distance(fingerMcp, wrist);

        return tipToWrist > mcpToWrist * 1.2;
    }

    /**
     * 判断是否为张开手掌
     */
    isOpenPalm(fingerStates) {
        return fingerStates.thumb &&
            fingerStates.index &&
            fingerStates.middle &&
            fingerStates.ring &&
            fingerStates.pinky;
    }

    /**
     * 判断是否为握拳
     */
    isFist(fingerStates) {
        return !fingerStates.thumb &&
            !fingerStates.index &&
            !fingerStates.middle &&
            !fingerStates.ring &&
            !fingerStates.pinky;
    }

    /**
     * 判断是否为食指指向
     */
    isPointing(fingerStates) {
        return !fingerStates.thumb &&
            fingerStates.index &&
            !fingerStates.middle &&
            !fingerStates.ring &&
            !fingerStates.pinky;
    }

    /**
     * 判断是否为剪刀手
     */
    isPeaceSign(fingerStates) {
        return !fingerStates.thumb &&
            fingerStates.index &&
            fingerStates.middle &&
            !fingerStates.ring &&
            !fingerStates.pinky;
    }

    /**
     * 判断是否为爱心手势
     */
    isHeartGesture(landmarks, fingerStates) {
        // 爱心手势：食指和拇指交叉，其他手指收起
        const indexTip = landmarks[8];
        const thumbTip = landmarks[4];
        const middleTip = landmarks[12];

        // 检查食指和拇指是否接近
        const distance = this.distance(indexTip, thumbTip);
        const isCrossed = distance < 0.05;

        // 检查其他手指是否收起
        const othersFolded = !fingerStates.middle &&
            !fingerStates.ring &&
            !fingerStates.pinky;

        return isCrossed && othersFolded;
    }

    /**
     * 判断是否为点赞
     */
    isThumbsUp(landmarks, fingerStates) {
        // 拇指向上，其他手指收起
        const thumbTip = landmarks[4];
        const thumbMcp = landmarks[2];
        const wrist = landmarks[0];

        // 拇指尖在手腕上方
        const thumbAboveWrist = thumbTip.y < wrist.y - 0.1;

        return fingerStates.thumb &&
            !fingerStates.index &&
            !fingerStates.middle &&
            !fingerStates.ring &&
            !fingerStates.pinky &&
            thumbAboveWrist;
    }

    /**
     * 检测动态手势
     */
    detectDynamicGesture(landmarks) {
        // 获取手掌中心位置
        const palmCenter = this.getPalmCenter(landmarks);
        const currentTime = Date.now();

        // 保存位置历史
        this.handPositions.push({
            x: palmCenter.x,
            y: palmCenter.y,
            time: currentTime
        });

        // 只保留最近500ms的位置
        this.handPositions = this.handPositions.filter(
            pos => currentTime - pos.time < 500
        );

        // 检测挥手
        if (this.detectWave()) {
            this.triggerDynamicGesture('wave');
        }

        // 检测画圆
        if (this.detectCircle()) {
            this.triggerDynamicGesture('circle');
        }

        // 检测拍手
        if (this.detectClap()) {
            this.triggerDynamicGesture('clap');
        }
    }

    /**
     * 获取手掌中心
     */
    getPalmCenter(landmarks) {
        // 使用手腕和中指根部的中点
        const wrist = landmarks[0];
        const middleFingerMcp = landmarks[9];
        return {
            x: (wrist.x + middleFingerMcp.x) / 2,
            y: (wrist.y + middleFingerMcp.y) / 2
        };
    }

    /**
     * 检测挥手
     */
    detectWave() {
        if (this.handPositions.length < 5) return false;

        const positions = this.handPositions;
        const horizontalMovement = Math.abs(
            positions[positions.length - 1].x - positions[0].x
        );
        const verticalMovement = Math.abs(
            positions[positions.length - 1].y - positions[0].y
        );

        // 水平移动明显大于垂直移动
        return horizontalMovement > 0.15 && verticalMovement < 0.05;
    }

    /**
     * 检测画圆
     */
    detectCircle() {
        if (this.handPositions.length < 10) return false;

        // 计算位置变化的总角度
        let totalAngleChange = 0;
        const positions = this.handPositions;

        for (let i = 1; i < positions.length - 1; i++) {
            const prev = positions[i - 1];
            const curr = positions[i];
            const next = positions[i + 1];

            const angle1 = Math.atan2(curr.y - prev.y, curr.x - prev.x);
            const angle2 = Math.atan2(next.y - curr.y, next.x - curr.x);

            let angleDiff = angle2 - angle1;
            // 规范化角度差到 -PI 到 PI
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            totalAngleChange += angleDiff;
        }

        // 如果总角度变化接近 2PI，则认为是画圆
        return Math.abs(totalAngleChange) > Math.PI * 1.5;
    }

    /**
     * 检测拍手
     */
    detectClap() {
        // 这个需要检测双手，暂时简化处理
        // 单手快速张开和握拳可以模拟拍手
        if (this.gestureHistory.length < 5) return false;

        const recent = this.gestureHistory.slice(-5);
        const hasOpen = recent.some(g => g === 'open_palm');
        const hasFist = recent.some(g => g === 'fist');

        return hasOpen && hasFist;
    }

    /**
     * 触发动态手势
     */
    triggerDynamicGesture(gesture) {
        // 防止重复触发
        const now = Date.now();
        if (this.dynamicGestureTimeout && now - this.dynamicGestureTimeout < 500) {
            return;
        }

        this.dynamicGestureTimeout = now;

        // 触发回调
        if (this.onGestureDetected) {
            this.onGestureDetected({
                gesture,
                confidence: 0.8,
                dynamic: true
            });
        }
    }

    /**
     * 计算置信度
     */
    calculateConfidence(landmarks) {
        // 简化的置信度计算
        // 实际应用中可以使用更复杂的算法
        return 0.85;
    }

    /**
     * 检查手势是否稳定
     */
    isGestureStable(gesture) {
        if (this.gestureHistory.length < this.gestureStabilityThreshold) {
            return false;
        }

        // 检查最近N次识别结果是否相同
        const recent = this.gestureHistory.slice(-this.gestureStabilityThreshold);
        return recent.every(g => g === gesture);
    }

    /**
     * 处理没有检测到手的情况
     */
    handleNoHandDetected() {
        // 清空历史
        if (this.gestureHistory.length > 0) {
            this.gestureHistory = [];
        }

        // 如果之前有手势，现在没有，触发未知手势
        if (this.currentGesture && this.currentGesture !== 'unknown') {
            this.previousGesture = this.currentGesture;
            this.currentGesture = 'unknown';

            if (this.onGestureDetected) {
                this.onGestureDetected({
                    gesture: 'unknown',
                    confidence: 0,
                    landmarks: null
                });
            }
        }
    }

    /**
     * 计算两点之间的距离
     */
    distance(point1, point2) {
        const dx = point1.x - point2.x;
        const dy = point1.y - point2.y;
        const dz = point1.z - point2.z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    /**
     * 设置手势检测回调
     */
    onGesture(callback) {
        this.onGestureDetected = callback;
    }

    /**
     * 获取当前手势
     */
    getCurrentGesture() {
        return this.currentGesture;
    }

    /**
     * 获取手势图标
     */
    getGestureIcon(gesture) {
        return this.gestureIcons[gesture] || this.gestureIcons.unknown;
    }

    /**
     * 获取手势名称
     */
    getGestureName(gesture) {
        return this.gestureNames[gesture] || this.gestureNames.unknown;
    }

    /**
     * 清理资源
     */
    dispose() {
        this.stop();
        if (this.hands) {
            this.hands.close();
        }
        this.initialized = false;
    }
}

// 导出单例
const gestureRecognizer = new GestureRecognizer();
