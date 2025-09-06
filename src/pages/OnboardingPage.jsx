import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  X,
  ArrowLeft,
  ArrowRight,
  Check,
  BookOpen,
  Target,
  Star,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const OnboardingPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [readingGoal, setReadingGoal] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [categories, setCategories] = useState([]);
  const [readingGoals, setReadingGoals] = useState([]);
  const [experienceLevels, setExperienceLevels] = useState([]);
  const [loading, setLoading] = useState(true);

  const steps = [
    {
      title: "Welcome to Smart E-Library",
      description:
        "Let's personalize your reading experience in just a few steps.",
    },
    {
      title: "What genres do you enjoy?",
      description:
        "Select at least 3 genres to help us recommend perfect books for you.",
    },
    {
      title: "Set your reading goals",
      description: "Tell us about your reading aspirations.",
    },
    {
      title: "What's your reading experience level?",
      description: "Help us tailor recommendations to your reading habits.",
    },
    {
      title: "You're all set!",
      description: "Ready to discover your next favorite book?",
    },
  ];

  // Fetch categories and reading goals from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [categoriesRes, readingGoalsRes, experienceLevelsRes] = await Promise.all([
          fetch('http://localhost:3000/api/category/view'),
          fetch('http://localhost:3000/api/readinggoals/view'),
          fetch('http://localhost:3000/api/experiencelevels/view')
        ]);
        
        const categoriesData = await categoriesRes.json();
        const readingGoalsData = await readingGoalsRes.json();
        const experienceLevelsData = await experienceLevelsRes.json();
        
        setCategories(categoriesData.filter(cat => cat.isActive));
        setReadingGoals(readingGoalsData.filter(goal => goal.isActive));
        setExperienceLevels(experienceLevelsData.filter(level => level.isActive));
      } catch (error) {
        console.error('Error fetching data:', error);
        // Fallback to empty arrays on error
        setCategories([]);
        setReadingGoals([]);
        setExperienceLevels([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);


  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding and redirect to signup with preferences
      const onboardingData = {
        selectedGenres,
        readingGoal,
        experienceLevel
      };
      
      // Store preferences in sessionStorage to pass to signup
      sessionStorage.setItem('onboardingPreferences', JSON.stringify(onboardingData));
      navigate('/signup');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      navigate("/");
    }
  };

  const toggleGenre = (categoryName) => {
    if (selectedGenres.includes(categoryName)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== categoryName));
    } else {
      setSelectedGenres([...selectedGenres, categoryName]);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: // Genre selection
        return selectedGenres.length >= 3;
      case 2: // Reading goal
        return readingGoal !== "";
      case 3: // Experience level
        return experienceLevel !== "";
      default:
        return true;
    }
  };

  const progressValue = (currentStep / (steps.length - 1)) * 100;

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
      {/* Header with progress and close button */}
      <div className="sticky top-0 bg-white z-10 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="flex items-center"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            {currentStep > 0 ? "Back" : "Home"}
          </Button>

          <div className="flex-1 max-w-md mx-8">
            <Progress value={progressValue} className="h-2" />
          </div>

          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="text-slate-500 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Step title and description */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-4">
            {steps[currentStep].title}
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {steps[currentStep].description}
          </p>
        </div>

        {/* Step content */}
        <div className="mb-8">
          {currentStep === 0 && (
            <div className="flex flex-col items-center">
              <img
                src="src/assets/logo.png"
                alt="e-library Logo"
                className="w-65 h-65 object-contain"
              />

              <div className="grid md:grid-cols-3 gap-4 mb-8">
                <div className="text-center p-6 bg-slate-50 rounded-lg">
                  <div className="bg-amber-100 text-amber-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Zap className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-2">
                    AI-Powered
                  </h3>
                  <p className="text-slate-600">
                    Smart recommendations based on your emotions and preferences
                  </p>
                </div>
                <div className="text-center p-6 bg-slate-50 rounded-lg">
                  <div className="bg-amber-100 text-amber-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Target className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-2">
                    Personalized
                  </h3>
                  <p className="text-slate-600">
                    Tailored to your reading goals and experience level
                  </p>
                </div>
                <div className="text-center p-6 bg-slate-50 rounded-lg">
                  <div className="bg-amber-100 text-amber-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-2">Curated</h3>
                  <p className="text-slate-600">
                    Discover hidden gems and popular favorites
                  </p>
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="text-slate-600">Loading categories...</div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {categories.map((category) => (
                    <button
                      key={category._id}
                      onClick={() => toggleGenre(category.categoryName)}
                      className={`p-4 rounded-lg border-2 text-center transition-all ${
                        selectedGenres.includes(category.categoryName)
                          ? "border-amber-500 bg-amber-50 text-amber-700 font-medium"
                          : "border-slate-200 hover:border-amber-300 hover:bg-amber-50 text-slate-700"
                      }`}
                    >
                      {category.categoryName}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="text-slate-600">Loading reading goals...</div>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {readingGoals.map((goal) => (
                    <button
                      key={goal._id}
                      onClick={() => setReadingGoal(goal.goalName)}
                      className={`p-6 rounded-xl border-2 text-left transition-all ${
                        readingGoal === goal.goalName
                          ? "border-amber-500 bg-amber-50"
                          : "border-slate-200 hover:border-amber-300 hover:bg-amber-50"
                      }`}
                    >
                      <h3 className="font-semibold text-slate-800 mb-2">
                        {goal.displayName}
                      </h3>
                      <p className="text-slate-600 text-sm">{goal.description}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentStep === 3 && (
            <div>
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="text-slate-600">Loading experience levels...</div>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {experienceLevels.map((level) => (
                    <button
                      key={level._id}
                      onClick={() => setExperienceLevel(level.levelName)}
                      className={`p-6 rounded-xl border-2 text-left transition-all ${
                        experienceLevel === level.levelName
                          ? "border-amber-500 bg-amber-50"
                          : "border-slate-200 hover:border-amber-300 hover:bg-amber-50"
                      }`}
                    >
                      <h3 className="font-semibold text-slate-800 mb-2">
                        {level.displayName}
                      </h3>
                      <p className="text-slate-600 text-sm">{level.description}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentStep === 4 && (
            <div className="flex flex-col items-center">
              <div className="bg-gradient-to-r from-amber-400 to-orange-500 p-6 rounded-full mb-8">
                <Check className="h-16 w-16 text-white" />
              </div>
              <div className="bg-slate-50 p-8 rounded-xl max-w-md text-center">
                <h3 className="font-semibold text-slate-800 mb-4">
                  Your Reading Profile
                </h3>
                <div className="space-y-3 text-sm text-slate-600">
                  <p>
                    <span className="font-medium">Favorite Genres:</span>{" "}
                    {selectedGenres.join(", ")}
                  </p>
                  <p>
                    <span className="font-medium">Reading Goal:</span>{" "}
                    {readingGoals.find((g) => g.goalName === readingGoal)?.displayName}
                  </p>
                  <p>
                    <span className="font-medium">Experience Level:</span>{" "}
                    {
                      experienceLevels.find((l) => l.levelName === experienceLevel)
                        ?.displayName
                    }
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-center">
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="bg-amber-600 hover:bg-amber-700 px-8 py-3 text-lg font-medium"
          >
            {currentStep === steps.length - 1 ? "Continue to Sign Up" : "Continue"}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
