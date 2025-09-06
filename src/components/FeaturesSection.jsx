import React from 'react';
import { Camera, BookOpen, Users, TrendingUp } from 'lucide-react';

const FeaturesSection = () => {
  const features = [
    {
      icon: Camera,
      title: "AI Emotion Detection",
      description: "Our advanced AI analyzes your facial expressions to understand your current emotional state"
    },
    {
      icon: BookOpen,
      title: "Smart Recommendations",
      description: "Get personalized book suggestions based on your mood, reading history, and preferences"
    },
    {
      icon: Users,
      title: "Community Driven",
      description: "Connect with fellow readers and share your thoughts on books that moved you"
    },
    {
      icon: TrendingUp,
      title: "Progress Tracking",
      description: "Monitor your reading journey and see how different books affect your emotional well-being"
    }
  ];

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-800 mb-4">
            Why Choose Our Smart Library?
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Experience the future of reading with emotion-aware technology
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-amber-100 rounded-lg flex items-center justify-center">
                <feature.icon className="h-8 w-8 text-amber-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">{feature.title}</h3>
              <p className="text-slate-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;