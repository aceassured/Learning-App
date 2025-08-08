import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, Book, Clock } from "lucide-react";

const subjects = [
  "Mathematics", "Science", "English", "History", "Geography", "Art", "Music", "PE"
];

const reminderTimes = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", 
  "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"
];

const questionsPerDay = [10, 20, 30];

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    grade: "",
    schoolName: "",
    selectedSubjects: [] as string[],
    reminderTime: "",
    dailyQuestions: 20,
  });

  const handleSubjectToggle = (subject: string) => {
    setFormData(prev => ({
      ...prev,
      selectedSubjects: prev.selectedSubjects.includes(subject)
        ? prev.selectedSubjects.filter(s => s !== subject)
        : [...prev.selectedSubjects, subject]
    }));
  };

  const handleCompleteSetup = async () => {
    if (formData.selectedSubjects.length < 3) {
      alert("Please select at least 3 subjects");
      return;
    }
    
    // TODO: Send data to backend
    console.log("Registration data:", formData);
    
    // Redirect to home with success message
    navigate("/home");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <button 
            onClick={() => navigate("/login")}
            className="p-2 -ml-2 rounded-lg hover:bg-app-gray-light"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Setup Your Profile</h1>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex-1 bg-app-gray-light rounded-full h-1">
                <div className="bg-app-navy h-1 rounded-full" style={{ width: "75%" }}></div>
              </div>
              <span className="text-xs text-app-gray">3/4</span>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-6">
          {/* Student Information */}
          <div className="space-y-4">
            <h2 className="font-medium text-foreground">Student Information</h2>
            
            <div>
              <label className="text-sm text-app-gray block mb-2">Full Name</label>
              <Input
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
              />
            </div>

            <div>
              <label className="text-sm text-app-gray block mb-2">Grade Level</label>
              <Select 
                value={formData.grade} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, grade: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your grade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10th Grade</SelectItem>
                  <SelectItem value="11">11th Grade</SelectItem>
                  <SelectItem value="12">12th Grade</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-app-gray block mb-2">School Name</label>
              <Input
                placeholder="Enter your school name"
                value={formData.schoolName}
                onChange={(e) => setFormData(prev => ({ ...prev, schoolName: e.target.value }))}
              />
            </div>
          </div>

          {/* Subjects */}
          <div className="space-y-4">
            <div>
              <h2 className="font-medium text-foreground">Subjects of Interest</h2>
              <p className="text-sm text-app-gray">Select at least 3 subjects you're interested in</p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {subjects.map((subject) => {
                const isSelected = formData.selectedSubjects.includes(subject);
                return (
                  <button
                    key={subject}
                    onClick={() => handleSubjectToggle(subject)}
                    className={`flex items-center gap-2 p-3 rounded-lg border transition-colors ${
                      isSelected
                        ? "bg-app-navy text-white border-app-navy"
                        : "bg-white border-border hover:border-app-navy-light"
                    }`}
                  >
                    <Book size={16} />
                    <span className="text-sm">{subject}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Learning Preferences */}
          <div className="space-y-4">
            <h2 className="font-medium text-foreground">Learning Preferences</h2>
            
            <div>
              <label className="text-sm text-app-gray block mb-2">Daily Notification Time</label>
              <Select 
                value={formData.reminderTime} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, reminderTime: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select notification time" />
                </SelectTrigger>
                <SelectContent>
                  {reminderTimes.map((time) => (
                    <SelectItem key={time} value={time}>{time}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-app-gray block mb-2">Questions Per Day</label>
              <Select 
                value={formData.dailyQuestions.toString()} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, dailyQuestions: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select daily questions" />
                </SelectTrigger>
                <SelectContent>
                  {questionsPerDay.map((num) => (
                    <SelectItem key={num} value={num.toString()}>{num} questions</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleCompleteSetup}
            disabled={formData.selectedSubjects.length < 3}
            className="w-full bg-app-navy hover:bg-app-navy-light text-white py-3"
          >
            Complete Setup
            <span className="ml-2">→</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
