import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { ChevronLeft, ChevronRight, Sparkles, RefreshCw } from 'lucide-react';
import { aiService } from '../utils/aiService';

interface AIRecommendation {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'academic' | 'wellness' | 'productivity' | 'social' | 'navigation';
  backgroundColor: string;
  animation: 'pulse' | 'bounce' | 'float' | 'glow' | 'gradient';
  priority: number;
}

interface AIRecommendationsProps {
  userEmail: string;
  onNavigateToLocation?: (location: string) => void;
}

export function AIRecommendations({ userEmail, onNavigateToLocation }: AIRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [currentRecommendation, setCurrentRecommendation] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRecommendations = async (forceRefresh = false) => {
    try {
      setIsLoading(!forceRefresh);
      setIsRefreshing(forceRefresh);
      setError(null);

      const recs = await aiService.generateRecommendations(userEmail);
      setRecommendations(recs);
      setCurrentRecommendation(0);
    } catch (err) {
      setError('Unable to load recommendations');
      console.error('Failed to load recommendations:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const nextRecommendation = () => {
    setCurrentRecommendation((prev) => (prev + 1) % recommendations.length);
  };

  const prevRecommendation = () => {
    setCurrentRecommendation((prev) => (prev - 1 + recommendations.length) % recommendations.length);
  };

  const getAnimationClass = (animation: string) => {
    switch (animation) {
      case 'pulse':
        return 'animate-[breathe_3s_ease-in-out_infinite]';
      case 'bounce':
        return 'animate-bounce';
      case 'float':
        return 'animate-[float_4s_ease-in-out_infinite]';
      case 'glow':
        return 'animate-[glow_3s_ease-in-out_infinite]';
      case 'gradient':
        return 'animate-[gradient_6s_ease_infinite]';
      default:
        return 'animate-[breathe_3s_ease-in-out_infinite]';
    }
  };

  const getCategoryIcon = (category: string) => {
    const icons = {
      academic: '📚',
      wellness: '🌱',
      productivity: '⚡',
      social: '👥',
      navigation: '🗺️'
    };
    return icons[category as keyof typeof icons] || '💡';
  };

  useEffect(() => {
    loadRecommendations();
  }, [userEmail]);

  useEffect(() => {
    if (recommendations.length > 1) {
      // Auto-rotate recommendations every 6 seconds
      const interval = setInterval(nextRecommendation, 6000);
      return () => clearInterval(interval);
    }
  }, [recommendations.length]);

  if (isLoading) {
    return (
      <Card className="overflow-hidden relative">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-primary animate-spin" />
            <span>Smart Recommendations</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-6">
              <div className="relative">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-violet-100 via-pink-50 to-cyan-100 rounded-2xl flex items-center justify-center animate-[breathe_2s_ease-in-out_infinite] shadow-lg">
                  <Sparkles className="w-10 h-10 text-primary animate-spin" />
                </div>
                <div className="absolute inset-0 w-20 h-20 mx-auto rounded-2xl bg-gradient-to-r from-violet-200/50 to-pink-200/50 animate-ping" />
              </div>
              <div className="space-y-3">
                <p className="font-semibold text-lg bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                  Generating personalized recommendations...
                </p>
                <p className="text-sm text-muted-foreground">
                  🧠 Analyzing your campus activity patterns
                </p>
                <div className="flex justify-center space-x-1">
                  <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || recommendations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span>Smart Recommendations</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 space-y-4">
            <div className="text-4xl">🤖</div>
            <p className="text-muted-foreground">
              {error || 'No recommendations available'}
            </p>
            <Button 
              onClick={() => loadRecommendations(true)} 
              variant="outline"
              disabled={isRefreshing}
            >
              {isRefreshing ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2" />
              )}
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentRec = recommendations[currentRecommendation];

  return (
    <>
      {/* Custom CSS animations */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          25% {
            transform: translateY(-5px) rotate(1deg);
          }
          50% {
            transform: translateY(-10px) rotate(0deg);
          }
          75% {
            transform: translateY(-5px) rotate(-1deg);
          }
        }

        @keyframes glow {
          0% {
            box-shadow: 0 0 10px rgba(139, 92, 246, 0.3), 0 0 20px rgba(139, 92, 246, 0.1);
            filter: brightness(1);
          }
          50% {
            box-shadow: 0 0 20px rgba(139, 92, 246, 0.5), 0 0 40px rgba(139, 92, 246, 0.2);
            filter: brightness(1.1);
          }
          100% {
            box-shadow: 0 0 10px rgba(139, 92, 246, 0.3), 0 0 20px rgba(139, 92, 246, 0.1);
            filter: brightness(1);
          }
        }

        @keyframes gradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        @keyframes breathe {
          0%, 100% {
            transform: scale(1);
            opacity: 0.8;
          }
          50% {
            transform: scale(1.05);
            opacity: 1;
          }
        }

        .gradient-bg {
          background-size: 200% 200%;
        }

        .shimmer-bg {
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.4),
            transparent
          );
          background-size: 200% 100%;
        }
      `}</style>

      <Card className="overflow-hidden relative">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <span>Smart Recommendations</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 px-2 py-1 bg-muted rounded-full text-xs">
                <span className={getCategoryIcon(currentRec.category)}></span>
                <span className="capitalize">{currentRec.category}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => loadRecommendations(true)}
                disabled={isRefreshing}
                className="h-8 w-8 p-0"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="relative">
            {/* Navigation buttons */}
            {recommendations.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={prevRecommendation}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 p-0 rounded-full bg-background/80 backdrop-blur-sm border shadow-sm hover:bg-background/90"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={nextRecommendation}
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 p-0 rounded-full bg-background/80 backdrop-blur-sm border shadow-sm hover:bg-background/90"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </>
            )}

            {/* Recommendation Content */}
            <div className="px-8 sm:px-12">
              <div
                className={`
                  relative rounded-2xl p-8 text-center
                  bg-gradient-to-br ${currentRec.backgroundColor}
                  border border-white/30 shadow-xl backdrop-blur-sm
                  ${currentRec.animation === 'gradient' ? 'gradient-bg' : ''}
                  transition-all duration-700 ease-out transform hover:scale-[1.02]
                  ${getAnimationClass(currentRec.animation)}
                `}
                style={{
                  backgroundSize: currentRec.animation === 'gradient' ? '200% 200%' : 'auto'
                }}
              >
                {/* Shimmer overlay */}
                <div className="absolute inset-0 rounded-2xl overflow-hidden">
                  <div className="shimmer-bg animate-[shimmer_3s_ease-in-out_infinite] absolute inset-0" />
                </div>

                {/* Animated Background Particles */}
                <div className="absolute inset-0 rounded-2xl overflow-hidden">
                  <div className="absolute top-4 left-4 w-3 h-3 bg-white/30 rounded-full animate-[float_2s_ease-in-out_infinite]" />
                  <div className="absolute top-8 right-8 w-2 h-2 bg-white/20 rounded-full animate-[float_3s_ease-in-out_infinite_0.5s]" />
                  <div className="absolute bottom-6 left-6 w-4 h-4 bg-white/25 rounded-full animate-[float_2.5s_ease-in-out_infinite_1s]" />
                  <div className="absolute bottom-4 right-4 w-2 h-2 bg-white/30 rounded-full animate-[float_3.5s_ease-in-out_infinite_1.5s]" />
                </div>

                {/* Content */}
                <div className="relative z-10">
                  <div 
                    className={`text-6xl mb-6 drop-shadow-lg ${
                      currentRec.animation === 'float' ? 'animate-[float_4s_ease-in-out_infinite]' :
                      currentRec.animation === 'bounce' ? 'animate-bounce' :
                      currentRec.animation === 'pulse' ? 'animate-[breathe_3s_ease-in-out_infinite]' :
                      'animate-[float_4s_ease-in-out_infinite]'
                    }`}
                  >
                    {currentRec.icon}
                  </div>
                  
                  <h3 className="mb-4 text-lg font-bold text-foreground drop-shadow-sm">
                    {currentRec.title}
                  </h3>
                  
                  <p className="text-muted-foreground leading-relaxed max-w-sm mx-auto">
                    {currentRec.description}
                  </p>

                  {/* AI Badge */}
                  <div className="mt-6">
                    <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-white/30 backdrop-blur-md border border-white/40 shadow-lg">
                      <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                      AI Powered
                    </span>
                  </div>
                </div>

                {/* Glowing border effect */}
                <div className="absolute inset-0 rounded-2xl border-2 border-transparent bg-gradient-to-r from-white/20 via-transparent to-white/20 opacity-50 animate-[gradient_4s_ease_infinite]" />
              </div>
            </div>

            {/* Recommendation indicators */}
            {recommendations.length > 1 && (
              <div className="flex justify-center mt-6 space-x-2">
                {recommendations.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentRecommendation(index)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === currentRecommendation 
                        ? 'bg-primary w-6' 
                        : 'bg-muted hover:bg-muted-foreground/30'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </CardContent>

        {/* Activity indicator */}
        <div className="absolute top-2 right-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="AI Active" />
        </div>
      </Card>
    </>
  );
}