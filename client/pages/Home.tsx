import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Flame, Calendar, Target, Trophy, BookOpen, TrendingUp, Star } from "lucide-react";
import Layout from "@/components/Layout";

export default function Home() {
  const [userData] = useState({
    name: "John",
    todayQuizCompleted: false,
    dayStreak: 7,
    weekProgress: [true, true, true, true, true, false, false], // Mon-Sun
    monthlyProgress: 15,
    monthlyTarget: 25,
  });

  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const achievements = [
    {
      icon: Flame,
      title: "7 Day Streak",
      description: "Complete this 5 times",
      count: 3,
    },
    {
      icon: Trophy,
      title: "Quiz Master",
      description: "70% answers correct",
      percentage: 85,
    },
    {
      icon: Star,
      title: "Rising Star",
      description: "Complete first week",
      completed: true,
    },
  ];

  const handleStartQuiz = () => {
    // Navigate to quiz page
    console.log("Starting quiz...");
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              Welcome back, {userData.name}!
            </h1>
            <p className="text-sm text-app-gray">January 15, 2025</p>
          </div>
          <div className="w-10 h-10 bg-app-gray-light rounded-full flex items-center justify-center">
            <span className="text-sm font-medium">🔔</span>
          </div>
        </div>

        <div className="px-4 space-y-6">
          {/* Today's Quiz */}
          <Card className="bg-app-navy text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen size={16} />
                    <span className="text-sm opacity-90">Today's Quiz</span>
                  </div>
                  <p className="text-xs opacity-75">Ready for 10 questions?</p>
                </div>
                <Button
                  onClick={handleStartQuiz}
                  disabled={userData.todayQuizCompleted}
                  className={`${
                    userData.todayQuizCompleted
                      ? "bg-white/20 text-white/50"
                      : "bg-white text-app-navy hover:bg-white/90"
                  }`}
                >
                  {userData.todayQuizCompleted ? "Completed" : "Start Daily Quiz"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats Row */}
          <div className="flex gap-4">
            {/* Day Streak */}
            <Card className="flex-1">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Flame className="text-orange-500" size={20} />
                  <span className="text-2xl font-bold">{userData.dayStreak}</span>
                </div>
                <p className="text-xs text-app-gray">Day Streak</p>
              </CardContent>
            </Card>

            {/* This Week */}
            <Card className="flex-1">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold mb-1">
                  {userData.weekProgress.filter(Boolean).length}/7
                </div>
                <p className="text-xs text-app-gray">This Week</p>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Progress */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-3">Weekly Progress</h3>
              <div className="flex justify-between items-center">
                {weekDays.map((day, index) => (
                  <div key={day} className="text-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 ${
                        userData.weekProgress[index]
                          ? "bg-app-success text-white"
                          : "bg-app-gray-light"
                      }`}
                    >
                      {userData.weekProgress[index] && "✓"}
                    </div>
                    <span className="text-xs text-app-gray">{day}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Monthly Target */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Monthly Target</h3>
                <span className="text-sm text-app-gray">
                  {userData.monthlyProgress}/{userData.monthlyTarget}
                </span>
              </div>
              <div className="w-full bg-app-gray-light rounded-full h-2">
                <div
                  className="bg-app-navy h-2 rounded-full transition-all"
                  style={{
                    width: `${(userData.monthlyProgress / userData.monthlyTarget) * 100}%`,
                  }}
                ></div>
              </div>
              <p className="text-xs text-app-gray mt-2">
                {userData.monthlyTarget - userData.monthlyProgress} days remaining
              </p>
            </CardContent>
          </Card>

          {/* Recent Achievements */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-3">Recent Achievements</h3>
              <div className="space-y-3">
                {achievements.map((achievement, index) => {
                  const Icon = achievement.icon;
                  return (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-app-navy/10 rounded-full flex items-center justify-center">
                        <Icon size={16} className="text-app-navy" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{achievement.title}</p>
                        <p className="text-xs text-app-gray">{achievement.description}</p>
                      </div>
                      <div className="text-right">
                        {"percentage" in achievement && (
                          <span className="text-sm font-medium text-app-success">
                            {achievement.percentage}%
                          </span>
                        )}
                        {"count" in achievement && (
                          <span className="text-sm font-medium">
                            {achievement.count}/5
                          </span>
                        )}
                        {"completed" in achievement && achievement.completed && (
                          <span className="text-app-success">✓</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
