import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { User, Bell, Moon, Volume2, Download, LogOut } from "lucide-react";

export default function Settings() {
  return (
    <Layout>
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h1 className="text-xl font-semibold">Settings</h1>
          <Bell size={20} className="text-app-gray" />
        </div>
        
        <div className="p-4 space-y-6">
          {/* Profile Information */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-app-gray-light rounded-full flex items-center justify-center">
                  <User size={20} className="text-app-gray" />
                </div>
                <div>
                  <h3 className="font-medium">Sarah Johnson</h3>
                  <p className="text-sm text-app-gray">Lincoln High School, Grade 11</p>
                </div>
              </div>
              <Button variant="outline" className="w-full">
                Edit Profile
              </Button>
            </CardContent>
          </Card>

          {/* Quiz Settings */}
          <div className="space-y-3">
            <h3 className="font-medium">Quiz Settings</h3>
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Questions Per Day</span>
                  <span className="text-sm text-app-gray">10 questions</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Quiz Timer Per Question</span>
                  <span className="text-sm text-app-gray">30 seconds</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notifications */}
          <div className="space-y-3">
            <h3 className="font-medium">Notifications</h3>
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Daily Reminders</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Reminder Time</span>
                  <span className="text-sm text-app-gray">06:00 PM</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* App Preferences */}
          <div className="space-y-3">
            <h3 className="font-medium">App Preferences</h3>
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Moon size={16} />
                    <span className="text-sm">Dark Mode</span>
                  </div>
                  <Switch />
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Volume2 size={16} />
                    <span className="text-sm">Sound Effects</span>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Data & Privacy */}
          <div className="space-y-3">
            <h3 className="font-medium">Data & Privacy</h3>
            <Card>
              <CardContent className="p-4 space-y-3">
                <button className="flex items-center gap-2 text-sm w-full text-left">
                  <Download size={16} />
                  Export My Data
                </button>
                <button className="flex items-center gap-2 text-sm w-full text-left">
                  Privacy Policy
                </button>
                <button className="flex items-center gap-2 text-sm w-full text-left">
                  Terms of Service
                </button>
              </CardContent>
            </Card>
          </div>

          <Button variant="outline" className="w-full text-destructive border-destructive hover:bg-destructive hover:text-white">
            <LogOut size={16} className="mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </Layout>
  );
}
