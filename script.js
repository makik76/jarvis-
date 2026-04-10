class BiometricScanner {
    constructor() {
        this.biometricScanner = document.getElementById('biometric-scanner');
        this.video = document.getElementById('videoElement');
        this.canvas = document.getElementById('faceCanvas');
        this.scanProgress = document.getElementById('scanProgress');
        this.progressText = document.getElementById('progressText');
        this.statusMessage = document.getElementById('statusMessage');
        this.systemLog = document.getElementById('systemLog');
        
        // Camera notification elements
        this.cameraNotification = document.getElementById('cameraNotification');
        this.retryCameraBtn = document.getElementById('retryCameraBtn');
        this.cancelCameraBtn = document.getElementById('cancelCameraBtn');
        
        // Biometric data elements
        this.retinalData = document.getElementById('retinal-data');
        this.encrData = document.getElementById('encr-data');
        this.geoData = document.getElementById('geo-data');
        this.netData = document.getElementById('net-data');
        
        this.stream = null;
        this.isScanning = false;
        this.scanProgressValue = 0;
        this.cameraAccessDenied = false;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updateStatusMessage('INITIALIZING...');
        setTimeout(() => {
            this.initializeSystem();
        }, 1000);
    }
    
    setupEventListeners() {
        // Camera notification buttons
        this.retryCameraBtn.addEventListener('click', () => {
            this.hideCameraNotification();
            this.retryCameraAccess();
        });
        
        this.cancelCameraBtn.addEventListener('click', () => {
            this.hideCameraNotification();
            this.handleCameraCancel();
        });
        
        // Handle page visibility
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.isScanning) {
                this.pauseScanning();
            } else if (!document.hidden && this.stream) {
                this.resumeScanning();
            }
        });
    }
    
    async initializeSystem() {
        try {
            this.updateStatusMessage('INITIALIZING SYSTEM...');
            
            // Simulate system boot
            await this.simulateBoot();
            
            // Start camera
            await this.startCamera();
            
            this.updateStatusMessage('SYSTEM READY');
            
            // Start face detection
            setTimeout(() => {
                this.startFaceDetection();
            }, 1000);
            
        } catch (error) {
            this.handleError(error);
        }
    }
    
    async simulateBoot() {
        return new Promise(resolve => {
            let bootProgress = 0;
            const bootInterval = setInterval(() => {
                bootProgress += 10;
                this.updateStatusMessage(`BOOTING... ${bootProgress}%`);
                
                if (bootProgress >= 100) {
                    clearInterval(bootInterval);
                    resolve();
                }
            }, 200);
        });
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
            this.video.style.display = 'block';
            
            await new Promise(resolve => {
                this.video.onloadedmetadata = resolve;
            });
            
            this.video.play();
            this.addLogEntry('[CAMERA]', 'Camera feed activated');
            this.cameraAccessDenied = false;
            
        } catch (error) {
            this.cameraAccessDenied = true;
            this.showCameraNotification();
            this.addLogEntry('[ERROR]', 'Camera access denied');
            throw new Error('Camera access denied. Please allow camera access to use biometric scanner.');
        }
    }
    
    startFaceDetection() {
        if (this.isScanning) return;
        
        this.isScanning = true;
        this.scanProgressValue = 0;
        this.updateStatusMessage('INITIATING FACIAL SCAN...');
        this.simulateFaceScanning();
    }
    
    simulateFaceScanning() {
        const scanInterval = setInterval(() => {
            if (!this.isScanning) {
                clearInterval(scanInterval);
                return;
            }
            
            if (this.scanProgressValue < 100) {
                this.scanProgressValue += Math.random() * 5 + 2;
                if (this.scanProgressValue > 100) this.scanProgressValue = 100;
                
                this.updateScanProgress(this.scanProgressValue);
                this.updateBiometricData();
                
                // Update status based on progress
                if (this.scanProgressValue < 25) {
                    this.updateStatusMessage('DETECTING FACIAL FEATURES...');
                } else if (this.scanProgressValue < 50) {
                    this.updateStatusMessage('ANALYZING RETINAL PATTERN...');
                } else if (this.scanProgressValue < 75) {
                    this.updateStatusMessage('MATCHING BIOMETRIC DATA...');
                } else if (this.scanProgressValue < 100) {
                    this.updateStatusMessage('VERIFYING IDENTITY...');
                }
            } else {
                clearInterval(scanInterval);
                this.onScanComplete();
            }
        }, 150);
    }
    
    updateScanProgress(value) {
        this.scanProgress.style.width = `${value}%`;
        this.progressText.textContent = `${Math.round(value)}%`;
    }
    
    updateBiometricData() {
        // Simulate changing biometric data during scan
        if (this.scanProgressValue > 20) {
            this.retinalData.textContent = this.generateHexData(8);
        }
        if (this.scanProgressValue > 40) {
            this.encrData.textContent = `${Math.floor(Math.random() * 512) + 256}B`;
        }
        if (this.scanProgressValue > 60) {
            this.geoData.textContent = `0x${this.generateHexData(4)}`;
        }
        if (this.scanProgressValue > 80) {
            this.netData.textContent = `0x${this.generateHexData(4)}`;
        }
    }
    
    generateHexData(length) {
        const chars = '0123456789ABCDEF';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }
    
    onScanComplete() {
        this.updateStatusMessage('BIOMETRIC AUTHENTICATION SUCCESSFUL');
        this.addLogEntry('[SUCCESS]', 'Face authentication completed successfully');
        
        // Flash success
        this.scanProgress.style.background = 'linear-gradient(90deg, #00ff00, #00ff00)';
        
        setTimeout(() => {
            this.resetScanner();
        }, 3000);
    }
    
    resetScanner() {
        this.scanProgressValue = 0;
        this.updateScanProgress(0);
        this.updateStatusMessage('READY FOR NEXT SCAN');
        this.scanProgress.style.background = 'linear-gradient(90deg, #00ff00, #00ffff)';
        this.isScanning = false;
        
        // Reset biometric data
        this.retinalData.textContent = '[SCANNING...]';
        this.addLogEntry('[RESET]', 'Authentication system reset');
    }
    
    pauseScanning() {
        this.isScanning = false;
        this.updateStatusMessage('SCAN PAUSED');
        this.addLogEntry('[PAUSE]', 'Authentication process paused');
    }
    
    resumeScanning() {
        if (this.scanProgressValue < 100) {
            this.startFaceDetection();
            this.addLogEntry('[RESUME]', 'Authentication process resumed');
        }
    }
    
    updateStatusMessage(message) {
        this.statusMessage.textContent = message;
    }
    
    addLogEntry(prefix, message) {
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        logEntry.textContent = `> ${prefix} ${message}`;
        
        this.systemLog.appendChild(logEntry);
        
        // Keep only last 10 logs
        while (this.systemLog.children.length > 10) {
            this.systemLog.removeChild(this.systemLog.firstChild);
        }
        
        // Scroll to bottom
        this.systemLog.scrollTop = this.systemLog.scrollHeight;
    }
    
    showCameraNotification() {
        this.cameraNotification.style.display = 'flex';
        this.updateStatusMessage('CAMERA ACCESS REQUIRED');
    }
    
    hideCameraNotification() {
        this.cameraNotification.style.display = 'none';
    }
    
    async retryCameraAccess() {
        this.updateStatusMessage('RETRYING CAMERA ACCESS...');
        this.addLogEntry('[RETRY]', 'Attempting to access camera again...');
        
        try {
            await this.startCamera();
            this.updateStatusMessage('CAMERA ACCESS GRANTED');
            this.addLogEntry('[SUCCESS]', 'Camera access granted');
            
            // Resume authentication if it was paused
            if (!this.isScanning && this.scanProgressValue < 100) {
                setTimeout(() => {
                    this.startFaceDetection();
                }, 1000);
            }
        } catch (error) {
            this.updateStatusMessage('CAMERA ACCESS DENIED');
            this.addLogEntry('[ERROR]', 'Camera access still denied');
            // Show notification again after a short delay
            setTimeout(() => {
                this.showCameraNotification();
            }, 1000);
        }
    }
    
    handleCameraCancel() {
        this.updateStatusMessage('CAMERA ACCESS CANCELLED');
        this.addLogEntry('[CANCEL]', 'User cancelled camera access');
        this.cameraAccessDenied = true;
        
        // Reset scanner to initial state
        this.resetScanner();
    }
    
    handleError(error) {
        console.error('Biometric scanner error:', error);
        this.updateStatusMessage('ERROR: ' + error.message);
        this.addLogEntry('[ERROR]', error.message);
        
        // Show error state
        this.scanProgress.style.background = 'linear-gradient(90deg, #ff0000, #ff4444)';
    }
    
    // Cleanup method
    cleanup() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }
    }
}

// Initialize the biometric scanner when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const scanner = new BiometricScanner();
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        scanner.cleanup();
    });
    
    // Handle browser back/forward navigation
    window.addEventListener('popstate', () => {
        scanner.cleanup();
    });
});

// Error handling for media device permissions
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.error('getUserMedia is not supported in this browser');
    document.body.innerHTML = `
        <div style="text-align: center; padding: 50px; color: #ff0000; font-family: monospace;">
            <h2>BROWSER NOT COMPATIBLE</h2>
            <p>Your browser does not support camera access.</p>
            <p>Please use a modern browser like Chrome, Firefox, or Edge.</p>
        </div>
    `;
}
