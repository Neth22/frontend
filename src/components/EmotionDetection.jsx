import React, { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Camera, Smile, Frown, Meh, Angry, Skull, AlertTriangle, Zap } from 'lucide-react';

const EmotionDetection = ({ onEmotionDetected }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [confidence, setConfidence] = useState(null);
  const [processingTime, setProcessingTime] = useState(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [faceBounds, setFaceBounds] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [availableCameras, setAvailableCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState(null);

  const emotions = {
    happy: { icon: Smile, color: 'text-green-500', bg: 'bg-green-50', label: 'Happy' },
    sad: { icon: Frown, color: 'text-blue-500', bg: 'bg-blue-50', label: 'Sad' },
    neutral: { icon: Meh, color: 'text-gray-500', bg: 'bg-gray-50', label: 'Neutral' },
    angry: { icon: Angry, color: 'text-red-500', bg: 'bg-red-50', label: 'Angry' },
    disgust: { icon: Skull, color: 'text-purple-500', bg: 'bg-purple-50', label: 'Disgust' },
    fear: { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-50', label: 'Fear' },
    surprise: { icon: Zap, color: 'text-cyan-500', bg: 'bg-cyan-50', label: 'Surprise' }
  };

  // Get available cameras
  const getCameras = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter(device => device.kind === 'videoinput');
      console.log('Available cameras:', videoInputs);
      setAvailableCameras(videoInputs);
      
      // Auto-select the first front-facing camera or first camera
      const frontCamera = videoInputs.find(camera => 
        camera.label.toLowerCase().includes('front') || 
        camera.label.toLowerCase().includes('user') ||
        camera.label.toLowerCase().includes('facetime')
      );
      const defaultCamera = frontCamera || videoInputs[0];
      if (defaultCamera) {
        setSelectedCameraId(defaultCamera.deviceId);
        console.log('Auto-selected camera:', defaultCamera.label);
      }
      
      return videoInputs;
    } catch (error) {
      console.error('Error getting cameras:', error);
      return [];
    }
  };

  const startCamera = async (cameraId = null) => {
    try {
      console.log('Starting camera...');
      
      // Get cameras if not already loaded
      if (availableCameras.length === 0) {
        await getCameras();
      }
      
      const constraints = { 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        } 
      };

      // If specific camera selected, use deviceId instead of facingMode
      if (cameraId) {
        constraints.video = {
          deviceId: { exact: cameraId },
          width: { ideal: 640 },
          height: { ideal: 480 }
        };
        console.log('Using specific camera:', cameraId);
      }

      console.log('Camera constraints:', constraints);
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      console.log('Got media stream:', stream);
      
      if (videoRef.current) {
        const video = videoRef.current;
        console.log('Video element exists:', video);
        console.log('Setting video source...');
        
        // Clear any existing source first
        if (video.srcObject) {
          const tracks = video.srcObject.getTracks();
          tracks.forEach(track => track.stop());
        }
        
        video.srcObject = stream;
        console.log('Stream set, srcObject:', video.srcObject);
        
        // Check stream tracks
        const tracks = stream.getTracks();
        console.log('Stream tracks:', tracks);
        tracks.forEach(track => {
          console.log(`Track: ${track.kind}, enabled: ${track.enabled}, state: ${track.readyState}`);
        });
        
        // Simple approach - just set ready after a short delay
        setTimeout(() => {
          console.log('Setting camera ready (simple approach)');
          setCameraReady(true);
        }, 1000);
        
        // Still add some basic event logging
        video.onloadedmetadata = () => {
          console.log('Metadata loaded - dimensions:', video.videoWidth, 'x', video.videoHeight);
        };
        
        video.onplay = () => console.log('Video playing');
        video.onerror = (e) => console.error('Video error:', e);
        
        // Force play attempt
        setTimeout(() => {
          console.log('Attempting to play video...');
          video.play().then(() => {
            console.log('Video play successful');
          }).catch(err => {
            console.log('Video play failed:', err);
          });
        }, 500);
      }
      
      setShowCamera(true);
      console.log('Camera UI shown');
    } catch (error) {
      console.error('Error accessing camera:', error);
      setErrorMessage('Failed to access camera. Please check permissions.');
    }
  };

  const drawFaceBounds = React.useCallback(() => {
    if (!faceBounds || !canvasRef.current || !videoRef.current) return;
    
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas size to match video display size
    canvas.width = video.offsetWidth;
    canvas.height = video.offsetHeight;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate scaling factors
    const scaleX = video.offsetWidth / video.videoWidth;
    const scaleY = video.offsetHeight / video.videoHeight;
    
    // Draw face bounding box
    const scaledX = faceBounds.x * scaleX;
    const scaledY = faceBounds.y * scaleY;
    const scaledWidth = faceBounds.width * scaleX;
    const scaledHeight = faceBounds.height * scaleY;
    
    ctx.strokeStyle = '#10B981'; // Green color
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(scaledX, scaledY, scaledWidth, scaledHeight);
    
    // Draw label
    ctx.fillStyle = '#10B981';
    ctx.font = '12px sans-serif';
    ctx.fillText('Face', scaledX, scaledY - 5);
  }, [faceBounds]);

  // Update face bounds visualization when bounds change
  React.useEffect(() => {
    if (faceBounds) {
      drawFaceBounds();
    }
  }, [faceBounds, drawFaceBounds]);

  // Cleanup video stream when component unmounts
  React.useEffect(() => {
    return () => {
      const video = videoRef.current;
      if (video && video.srcObject) {
        const tracks = video.srcObject.getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, []);

  const retryDetection = () => {
    setErrorMessage(null);
    setDetectedEmotion(null);
    setConfidence(null);
    detectEmotion();
  };

  const detectEmotion = async () => {
    setIsDetecting(true);
    setErrorMessage(null);
    
    try {
      // Check if video is ready
      const video = videoRef.current;
      if (!video || !video.videoWidth || !video.videoHeight) {
        throw new Error('Video not ready. Please wait for camera to initialize.');
      }

      console.log('Video dimensions:', video.videoWidth, 'x', video.videoHeight);

      // Capture frame from video
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to base64
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      console.log('Image data length:', imageData.length);
      
      // Send to Flask emotion detection server
      console.log('Sending request to Flask server...');
      const response = await fetch('http://127.0.0.1:5000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: imageData,
          mode: 'enhanced'
        }),
      });

      console.log('Flask response status:', response.status);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();
      console.log('Flask response:', result);
      
      if (result.success) {
        // Use the emotion directly from Flask (no mapping needed)
        const detectedEmotionKey = result.emotion.toLowerCase();
        console.log('Detected emotion:', detectedEmotionKey);
        
        // Ensure the emotion is supported in our UI
        if (emotions[detectedEmotionKey]) {
          setDetectedEmotion(detectedEmotionKey);
          setConfidence(result.confidence);
          setProcessingTime(result.processing_time_ms);
          setFaceDetected(result.face_detected);
          setFaceBounds(result.face_bbox);
          onEmotionDetected(detectedEmotionKey);
          console.log('Emotion detection successful:', detectedEmotionKey, 'confidence:', result.confidence);
        } else {
          // Fallback for unsupported emotions
          setDetectedEmotion('neutral');
          setConfidence(0.5);
          onEmotionDetected('neutral');
          console.warn(`Unsupported emotion detected: ${result.emotion}`);
        }
      } else {
        console.error('Detection failed:', result.error);
        // Handle specific error cases
        if (result.error.includes('No face detected')) {
          setErrorMessage('No face detected. Please position your face clearly in the camera view.');
        } else if (result.error.includes('Server not initialized')) {
          setErrorMessage('Emotion detection service is starting up. Please try again in a moment.');
        } else {
          setErrorMessage(`Detection failed: ${result.error}`);
        }
        
        // Still set a fallback emotion
        setDetectedEmotion('neutral');
        onEmotionDetected('neutral');
      }
    } catch (error) {
      console.error('Error detecting emotion:', error);
      
      // Handle network errors
      if (error.message.includes('Failed to fetch')) {
        setErrorMessage('Cannot connect to emotion detection service. Please make sure the Flask server is running.');
      } else if (error.message.includes('Video not ready')) {
        setErrorMessage('Camera is still initializing. Please wait a moment and try again.');
      } else {
        setErrorMessage(`Error: ${error.message}`);
      }
      
      // Fallback to neutral emotion on error
      setDetectedEmotion('neutral');
      onEmotionDetected('neutral');
    } finally {
      setIsDetecting(false);
      console.log('Detection process completed');
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Camera className="mr-2 h-5 w-5" />
            Emotion Detection
          </CardTitle>
          <CardDescription>
            Let AI analyze your mood to recommend perfect books for you
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!showCamera ? (
            <div className="text-center space-y-4">
              <div className="w-32 h-32 mx-auto bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                <Camera className="h-12 w-12 text-slate-400" />
              </div>
              
              {availableCameras.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Select Camera:
                  </label>
                  <select 
                    value={selectedCameraId || ''} 
                    onChange={(e) => setSelectedCameraId(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {availableCameras.map((camera) => (
                      <option key={camera.deviceId} value={camera.deviceId}>
                        {camera.label || `Camera ${camera.deviceId.slice(0, 8)}...`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              
              <div className="flex gap-2">
                {availableCameras.length === 0 && (
                  <Button onClick={getCameras} variant="outline" className="flex-1">
                    Find Cameras
                  </Button>
                )}
                <Button 
                  onClick={() => startCamera(selectedCameraId)} 
                  className="flex-1"
                  disabled={availableCameras.length > 0 && !selectedCameraId}
                >
                  Enable Camera
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline
                  muted 
                  width="100%"
                  height="192"
                  style={{ 
                    backgroundColor: '#111827',
                    borderRadius: '8px',
                    transform: 'scaleX(-1)',
                    display: 'block',
                    border: '2px solid #10B981'
                  }}
                />
                
                {/* Face detection overlay canvas */}
                {faceBounds && (
                  <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-48 pointer-events-none rounded-lg"
                    style={{ mixBlendMode: 'multiply' }}
                  />
                )}
                
                {/* Face detection indicator */}
                {faceDetected && (
                  <div className="absolute top-2 left-2">
                    <Badge className="bg-green-500 text-white">
                      Face Detected
                    </Badge>
                  </div>
                )}
                
                {isDetecting && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                    <div className="text-white text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                      <p>Detecting emotion...</p>
                    </div>
                  </div>
                )}
              </div>
              
              {errorMessage && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {errorMessage}
                    <Button 
                      variant="link" 
                      className="p-0 ml-2 h-auto text-red-600 underline text-sm"
                      onClick={retryDetection}
                    >
                      Try Again
                    </Button>
                  </AlertDescription>
                </Alert>
              )}

              {detectedEmotion && !errorMessage && (
                <div className="space-y-3">
                  <Alert className={emotions[detectedEmotion].bg}>
                    <AlertDescription className="flex items-center justify-between">
                      <div className="flex items-center">
                        {React.createElement(emotions[detectedEmotion].icon, {
                          className: `mr-2 h-4 w-4 ${emotions[detectedEmotion].color}`
                        })}
                        <span>Detected emotion: <strong className="ml-1">{emotions[detectedEmotion].label}</strong></span>
                      </div>
                      {confidence && (
                        <Badge variant="secondary" className="ml-2">
                          {(confidence * 100).toFixed(1)}%
                        </Badge>
                      )}
                    </AlertDescription>
                  </Alert>

                  {(confidence || processingTime) && (
                    <div className="flex justify-between text-sm text-slate-600 bg-slate-50 p-2 rounded">
                      {confidence && (
                        <span>Confidence: {(confidence * 100).toFixed(1)}%</span>
                      )}
                      {processingTime && (
                        <span>Processing: {processingTime}ms</span>
                      )}
                    </div>
                  )}
                </div>
              )}
              
              {!cameraReady && showCamera && (
                <div className="flex gap-2">
                  <Button 
                    onClick={() => setCameraReady(true)} 
                    variant="outline"
                    className="flex-1"
                  >
                    Skip Wait
                  </Button>
                </div>
              )}

              <Button 
                onClick={detectEmotion} 
                disabled={isDetecting || !cameraReady}
                className="w-full"
              >
                {isDetecting ? 'Analyzing...' : cameraReady ? 'Detect My Emotion' : 'Camera Initializing...'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmotionDetection;