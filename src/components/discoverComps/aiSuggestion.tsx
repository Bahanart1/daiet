import React, { useState, useEffect } from "react";

const AISuggestion = () => {
  const [currentSuggestion, setCurrentSuggestion] = useState(0);

  const suggestions = [
    {
      icon: "🥗",
      title: "Nutrition Tip",
      text: "Try adding colorful vegetables to your next meal. The more colors, the more nutrients!",
    },
    {
      icon: "💧",
      title: "Hydration Reminder",
      text: "Great job on your water intake! Keep it up to maintain optimal hydration.",
    },
    {
      icon: "🏃‍♀️",
      title: "Activity Boost",
      text: "Consider a 10-minute walk after lunch to boost your energy and aid digestion.",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSuggestion((prev) => (prev + 1) % suggestions.length);
    }, 8000);

    return () => clearInterval(timer);
  }, [suggestions.length]);

  return (
    <div className="bg-gradient-to-br from-daiet-orange/10 to-daiet-green/10 rounded-2xl p-6 shadow-sm border border-daiet-orange/20 hover:shadow-md transition-shadow duration-300 animate-scale-in">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-gradient-to-br from-daiet-orange to-daiet-green rounded-full flex items-center justify-center text-white font-bold text-sm">
            AI
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-xl">
              {suggestions[currentSuggestion].icon}
            </span>
            <h3 className="text-sm font-semibold text-gray-800">
              {suggestions[currentSuggestion].title}
            </h3>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">
            {suggestions[currentSuggestion].text}
          </p>

          <div className="flex items-center justify-between mt-4">
            <div className="flex space-x-1">
              {suggestions.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentSuggestion
                      ? "bg-daiet-orange"
                      : "bg-gray-300"
                  }`}
                />
              ))}
            </div>

            <button className="text-xs text-daiet-orange hover:text-daiet-orange/80 font-medium transition-colors duration-200">
              More tips →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISuggestion;
