class FaceVerificationSystem {
    constructor() {
        this.video = document.getElementById('videoElement');
        this.statusText = document.getElementById('statusText');
        this.instructionText = document.getElementById('instructionText');
        this.progressFill = document.getElementById('progressFill');
        this.progressPercentage = document.getElementById('progressPercentage');
        this.progressBar = document.querySelector('.progress-bar');
        this.voiceButton = document.getElementById('voiceButton');
        this.sendButton = document.getElementById('sendButton');
        this.sendElementButton = document.getElementById('sendElementButton');
        
        this.progress = 0;
        this.isVoiceActive = true;
        this.isVerifying = false;
        this.stream = null;
        
        this.init();
    }
    
    async init() {
        try {
            await this.startCamera();
            this.setupEventListeners();
            this.startVerification();
        } catch (error) {
            this.handleError(error);
        }
    }
    
    async startCamera() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                },
                audio: false
            });
            
            this.video.srcObject = this.stream;
            
            this.video.onloadedmetadata = () => {
                this.video.play();
                this.updateStatus('Camera ready', 'Please position your face within the frame');
            };
            
        } catch (error) {
            throw new Error('Camera access denied. Please allow camera access to use face verification.');
        }
    }
    
    setupEventListeners() {
        this.voiceButton.addEventListener('click', () => {
            this.toggleVoiceFeedback();
        });
        
        this.sendButton.addEventListener('click', () => {
            this.handleSend();
        });
        
        this.sendElementButton.addEventListener('click', () => {
            this.handleSendElement();
        });
        
        // Handle page visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseVerification();
            } else {
                this.resumeVerification();
            }
        });
    }
    
    startVerification() {
        if (this.isVerifying) return;
        
        this.isVerifying = true;
        this.updateStatus('Analyzing biometric data...', 'Please position your face within the frame');
        this.simulateProgress();
    }
    
    simulateProgress() {
        const progressInterval = setInterval(() => {
            if (!this.isVerifying) {
                clearInterval(progressInterval);
                return;
            }
            
            if (this.progress < 100) {
                this.progress += Math.random() * 3 + 1;
                if (this.progress > 100) this.progress = 100;
                
                this.updateProgress(this.progress);
                
                // Update status based on progress
                if (this.progress < 30) {
                    this.updateStatus('Detecting face...', 'Keep your face visible in the frame');
                } else if (this.progress < 60) {
                    this.updateStatus('Analyzing facial features...', 'Please hold still');
                } else if (this.progress < 90) {
                    this.updateStatus('Matching biometric data...', 'Almost done');
                } else {
                    this.updateStatus('Verification complete', 'Face successfully verified');
                }
            } else {
                clearInterval(progressInterval);
                this.onVerificationComplete();
            }
        }, 200);
    }
    
    updateProgress(value) {
        this.progress = value;
        this.progressFill.style.width = `${value}%`;
        this.progressPercentage.textContent = `${Math.round(value)}%`;
        
        // Update circular progress bar
        const circumference = 2 * Math.PI * 150;
        const offset = circumference - (value / 100) * circumference;
        this.progressBar.style.strokeDashoffset = offset;
    }
    
    updateStatus(status, instruction) {
        this.statusText.textContent = status;
        this.instructionText.textContent = instruction;
        
        if (this.isVoiceActive && status !== this.statusText.textContent) {
            this.speak(status);
        }
    }
    
    toggleVoiceFeedback() {
        this.isVoiceActive = !this.isVoiceActive;
        this.voiceButton.classList.toggle('active', this.isVoiceActive);
        
        if (this.isVoiceActive) {
            this.voiceButton.innerHTML = '<span class="voice-icon">?</span> Voice feedback active';
            this.speak('Voice feedback activated');
        } else {
            this.voiceButton.innerHTML = '<span class="voice-icon">?</span> Voice feedback inactive';
        }
    }
    
    speak(text) {
        if ('speechSynthesis' in window && this.isVoiceActive) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.9;
            utterance.pitch = 1;
            utterance.volume = 0.8;
            speechSynthesis.speak(utterance);
        }
    }
    
    pauseVerification() {
        this.isVerifying = false;
    }
    
    resumeVerification() {
        if (this.progress < 100) {
            this.startVerification();
        }
    }
    
    onVerificationComplete() {
        this.updateStatus('Verification successful', 'Your identity has been confirmed');
        this.speak('Verification successful. Welcome.');
        
        // Add success animation
        document.querySelector('.camera-frame').style.boxShadow = '0 0 50px rgba(0, 255, 100, 0.5)';
        
        setTimeout(() => {
            this.openMainInterface();
        }, 2000);
    }
    
    openMainInterface() {
        // Open the main interface
        window.location.href = 'main_interface.html';
    }
    
    handleSend() {
        this.speak('Sending verification data');
        console.log('Sending verification data...');
        
        // Simulate sending data
        setTimeout(() => {
            this.speak('Data sent successfully');
            console.log('Verification data sent successfully');
        }, 1500);
    }
    
    handleSendElement() {
        this.speak('Sending element data');
        console.log('Sending element data...');
        
        // Simulate sending element
        setTimeout(() => {
            this.speak('Element sent successfully');
            console.log('Element data sent successfully');
        }, 1500);
    }
    
    handleError(error) {
        console.error('Face verification error:', error);
        this.updateStatus('Error', error.message);
        
        // Show error in the UI
        this.progressFill.style.background = 'linear-gradient(90deg, #ff4a4a, #ff0000)';
        document.querySelector('.camera-frame').style.boxShadow = '0 0 50px rgba(255, 74, 74, 0.5)';
    }
    
    // Cleanup method
    cleanup() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }
        if (speechSynthesis.speaking) {
            speechSynthesis.cancel();
        }
    }
}

// Initialize the face verification system when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const verificationSystem = new FaceVerificationSystem();
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        verificationSystem.cleanup();
    });
    
    // Handle browser back/forward navigation
    window.addEventListener('popstate', () => {
        verificationSystem.cleanup();
    });
});

// Error handling for media device permissions
navigator.mediaDevices.getUserMedia = navigator.mediaDevices.getUserMedia || 
    navigator.webkitGetUserMedia || 
    navigator.mozGetUserMedia;

if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.error('getUserMedia is not supported in this browser');
    document.body.innerHTML = `
        <div style="text-align: center; padding: 50px; color: #ff4a4a;">
            <h2>Browser Not Supported</h2>
            <p>Your browser does not support camera access. Please use a modern browser like Chrome, Firefox, or Edge.</p>
        </div>
    `;
}
