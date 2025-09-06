import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera } from 'lucide-react';

const EmotionDetectionSimple = ({ onEmotionDetected }) => {
  const videoRef = useRef(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [countdown, setCountdown] = useState(null);

  const startCamera = async () => {
    try {
      console.log('Starting camera...');
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });
      
      console.log('Got stream:', mediaStream);
      setStream(mediaStream);
      setShowCamera(true);
      
    } catch (error) {
      console.error('Camera error:', error);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setShowCamera(false);
    }
  };

  // Effect to handle video stream assignment
  useEffect(() => {
    if (stream && videoRef.current) {
      console.log('Assigning stream to video element');
      videoRef.current.srcObject = stream;
      
      const handleCanPlay = () => {
        console.log('Video can play, attempting to play...');
        videoRef.current.play().catch(e => {
          console.error('Auto play failed:', e);
        });
      };

      const handlePlay = () => {
        console.log('Video is now playing!');
      };

      const handleLoadedMetadata = () => {
        console.log('Video metadata loaded, dimensions:', 
          videoRef.current.videoWidth, 'x', videoRef.current.videoHeight);
      };

      videoRef.current.addEventListener('canplay', handleCanPlay);
      videoRef.current.addEventListener('play', handlePlay);
      videoRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);

      // Cleanup event listeners
      return () => {
        if (videoRef.current) {
          videoRef.current.removeEventListener('canplay', handleCanPlay);
          videoRef.current.removeEventListener('play', handlePlay);
          videoRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
        }
      };
    }
  }, [stream]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const detectEmotion = async () => {
    if (!stream || !videoRef.current) return;
    
    setIsDetecting(true);
    
    try {
      // Wait a moment for video to stabilize
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Capture frame from video
      const canvas = document.createElement('canvas');
      const video = videoRef.current;
      
      // Make sure video has dimensions
      if (video.videoWidth === 0 || video.videoHeight === 0) {
        throw new Error('Video not ready - no dimensions');
      }
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      // Draw image normally (don't flip for now to avoid issues)
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to base64 with higher quality
      const imageData = canvas.toDataURL('image/jpeg', 0.95);
      
      console.log('Captured image:', {
        width: canvas.width,
        height: canvas.height,
        dataLength: imageData.length
      });
      
      // Store captured image for preview
      setCapturedImage(imageData);
      
      // Send to Flask emotion detection server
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

      const result = await response.json();
      
      if (result.success) {
        // Store emotion in lowercase for consistency
        const emotionLower = result.emotion.toLowerCase();
        setDetectedEmotion(emotionLower);
        setConfidence(result.confidence);
        console.log('Emotion detected:', emotionLower, 'confidence:', result.confidence);
        
        // Show results with countdown before closing
        if (onEmotionDetected) {
          setCountdown(3);
          const countdownInterval = setInterval(() => {
            setCountdown(prev => {
              if (prev <= 1) {
                clearInterval(countdownInterval);
                onEmotionDetected(emotionLower);
                return null;
              }
              return prev - 1;
            });
          }, 1000);
        }
      } else {
        console.error('Detection failed:', result.error);
        // Clear previous results on failure
        setDetectedEmotion(null);
        setConfidence(null);
      }
    } catch (error) {
      console.error('Error detecting emotion:', error);
      // Clear results on error
      setDetectedEmotion(null);
      setConfidence(null);
      setCapturedImage(null);
    } finally {
      setIsDetecting(false);
    }
  };

  return (
    <div className="max-w-sm sm:max-w-lg md:max-w-xl lg:max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Camera className="mr-2 h-5 w-5" />
            Simple Camera Test
          </CardTitle>
          <CardDescription>
            Basic camera functionality test
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!showCamera ? (
            <div className="text-center">
              <Button onClick={startCamera} className="w-full">
                Enable Camera
              </Button>
            </div>
          ) : (
            <div>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline
                muted 
                className="w-full h-auto bg-black border-2 border-green-500 rounded-lg"
                style={{ 
                  transform: 'scaleX(-1)',
                  aspectRatio: '4/3',
                  maxHeight: '400px'
                }}
              />
              <div className="flex gap-3 mt-4">
                <Button 
                  onClick={detectEmotion} 
                  disabled={isDetecting}
                  className="flex-1 h-11"
                  size="lg"
                >
                  {isDetecting ? 'Analyzing...' : 'Detect My Emotion'}
                </Button>
                <Button onClick={stopCamera} variant="outline" className="px-6">
                  Stop Camera
                </Button>
              </div>
              
              {capturedImage && (
                <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 mb-3">Image sent to Flask API:</p>
                  <img 
                    src={capturedImage} 
                    alt="Captured frame" 
                    className="w-full max-w-xs mx-auto h-24 sm:h-32 object-cover rounded border shadow-sm"
                    style={{ transform: 'scaleX(-1)' }}
                  />
                </div>
              )}

              {detectedEmotion && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-medium text-green-800">
                    Detected: <span className="capitalize">{detectedEmotion}</span>
                    {confidence && (
                      <span className="ml-2 text-green-600">
                        ({(confidence * 100).toFixed(1)}% confident)
                      </span>
                    )}
                  </p>
                  {countdown && (
                    <p className="text-xs text-green-600 mt-2">
                      Showing book recommendations in {countdown} seconds...
                    </p>
                  )}
                </div>
              )}
              
              <p className="text-xs text-center mt-2 text-gray-500">
                ✅ Camera working with Flask API integration
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmotionDetectionSimple;