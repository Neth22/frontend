import React from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Camera, Play, Star, TrendingUp, Users } from "lucide-react";

const HeroSection = ({ onEmotionDetection }) => {
  return (
    <section className="bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div className="order-2 lg:order-1">
            <div className="mb-6">
              <Badge
                variant="secondary"
                className="mb-4 bg-amber-100 text-amber-800"
              >
                AI-Powered Reading Experience
              </Badge>
              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-slate-800 mb-6 leading-tight">
                Expand your mind,
                <br />
                <span className="text-amber-600">reading a book</span>
                <span className="ml-2 text-slate-800">→</span>
              </h1>
              <p className="text-lg lg:text-xl text-slate-600 mb-8 leading-relaxed max-w-lg">
                Books are magical. They can teach us, transport us out of our
                comfort zones, and make us feel like we have found safe,
                peaceful places that have never even existed.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Button
                size="lg"
                className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 text-lg"
                onClick={onEmotionDetection}
              >
                <Camera className="mr-2 h-5 w-5" />
                Start Reading with AI
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-amber-600 text-amber-600 hover:bg-amber-50 px-8 py-3"
              >
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>

            {/* Social Proof */}
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-sm text-slate-600">
                <div className="flex -space-x-2">
                  <Avatar className="w-8 h-8 border-2 border-white">
                    <AvatarImage src="/api/placeholder/32/32" />
                    <AvatarFallback className="bg-blue-500 text-white text-xs">
                      JD
                    </AvatarFallback>
                  </Avatar>
                  <Avatar className="w-8 h-8 border-2 border-white">
                    <AvatarImage src="/api/placeholder/32/32" />
                    <AvatarFallback className="bg-green-500 text-white text-xs">
                      SM
                    </AvatarFallback>
                  </Avatar>
                  <Avatar className="w-8 h-8 border-2 border-white">
                    <AvatarImage src="/api/placeholder/32/32" />
                    <AvatarFallback className="bg-purple-500 text-white text-xs">
                      AL
                    </AvatarFallback>
                  </Avatar>
                  <div className="w-8 h-8 bg-amber-100 border-2 border-white rounded-full flex items-center justify-center">
                    <span className="text-xs font-semibold text-amber-600">
                      +
                    </span>
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-slate-800">2500+</div>
                  <div className="text-slate-500">Daily Visitors</div>
                </div>
              </div>

              <div className="h-8 w-px bg-slate-300"></div>

              <div className="flex items-center space-x-1 text-sm">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="font-medium text-slate-700">4.9</span>
                <span className="text-slate-500">(2.1k reviews)</span>
              </div>
            </div>
          </div>

          {/* Right Column - Visual */}
          <div className="order-1 lg:order-2 relative">
            <div className="relative z-10">
              {/* Main Image Placeholder */}
              <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl p-8 shadow-2xl">
                <img
                  src="./src/assets/ED-1.png"
                  alt="Books and Reading Illustration"
                  className="w-full h-80 object-cover rounded-lg"
                />

                {/* Floating Quote Card */}
                <div className="absolute -bottom-6 -left-6 bg-amber-600 text-white p-4 rounded-lg shadow-lg max-w-xs">
                  <p className="text-sm font-medium mb-2">
                    "Every breath is a chance to reborn spiritually. But to be
                    reborn into a new life, you have to die before dying."
                  </p>
                  <p className="text-xs text-amber-200">- Rumi</p>
                </div>
              </div>

              {/* Books of the Week Card */}
              <div className="absolute top-4 right-4 bg-white p-4 rounded-lg shadow-lg border min-w-[200px]">
                <h3 className="font-semibold text-slate-800 mb-3 text-sm">
                  Suggets Books for You
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-10 bg-blue-600 rounded flex-shrink-0"></div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">
                        The Midnight Library
                      </p>
                      <div className="flex text-amber-400 text-xs">
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-10 bg-green-600 rounded flex-shrink-0"></div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">
                        Atomic Habits
                      </p>
                      <div className="flex text-amber-400 text-xs">
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Card */}
              <div className="absolute -top-4 -left-4 bg-white p-3 rounded-lg shadow-lg border">
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-slate-800">92%</p>
                    <p className="text-xs text-slate-600">Improved Focus</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Background Decorations */}
            <div className="absolute top-20 -right-8 w-20 h-20 bg-amber-200 rounded-full opacity-50 blur-xl"></div>
            <div className="absolute bottom-20 -left-8 w-32 h-32 bg-orange-200 rounded-full opacity-30 blur-2xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
