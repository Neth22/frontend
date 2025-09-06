import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Import all components

import HeroSection from "@/components/HeroSection";
import SearchSection from "@/components/SearchSection";
import TrendingBooksCarousel from "@/components/TrendingBooksCarousel";
import EmotionDetectionSimple from "@/components/EmotionDetectionSimple";
import BookRecommendations from "@/components/BookRecommendations";
import FeaturesSection from "@/components/FeaturesSection";
import StatsSection from "@/components/StatsSection";


const SmartELibraryApp = () => {
  const [user, setUser] = useState(null);
  const [currentEmotion, setCurrentEmotion] = useState(null);
  const [showEmotionModal, setShowEmotionModal] = useState(false);

  
  const handleEmotionDetection = () => {
    setShowEmotionModal(true);
  };

  const handleEmotionDetected = (emotion) => {
    setCurrentEmotion(emotion);
    setShowEmotionModal(false);
  };

  // Auto-scroll to books section when emotion is detected
  useEffect(() => {
    if (currentEmotion) {
      console.log('Auto-scrolling for emotion:', currentEmotion);
      // Longer delay to ensure the BookRecommendations component has fully loaded
      setTimeout(() => {
        const element = document.getElementById('emotion-books');
        console.log('Found element:', element);
        if (element) {
          element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
          console.log('Scrolled to emotion books section');
        } else {
          console.log('emotion-books element not found');
        }
      }, 500);
    }
  }, [currentEmotion]);

  return (
    <div className="min-h-screen bg-white">
     
      <HeroSection onEmotionDetection={handleEmotionDetection} />
      <SearchSection />
      <TrendingBooksCarousel />
      <FeaturesSection />
      {currentEmotion && <BookRecommendations emotion={currentEmotion} />}
      {/* <StatsSection /> */}

      <Dialog open={showEmotionModal} onOpenChange={setShowEmotionModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Emotion-Based Book Recommendation</DialogTitle>
            <DialogDescription>
              Let our AI analyze your mood to find the perfect books for you
            </DialogDescription>
          </DialogHeader>
          <EmotionDetectionSimple onEmotionDetected={handleEmotionDetected} />
        </DialogContent>
      </Dialog>

      
    </div>
  );
};

export default SmartELibraryApp;
