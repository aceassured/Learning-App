import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { BarChart3, TrendingUp, Target } from "lucide-react";

export default function Progress() {
  return (
    <Layout>
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h1 className="text-xl font-semibold">Progress & Stats</h1>
          <div className="text-app-gray">
            <BarChart3 size={20} />
          </div>
        </div>
        
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-app-navy">2,847</div>
                <p className="text-xs text-app-gray">Total Questions</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-app-success">87.3%</div>
                <p className="text-xs text-app-gray">Overall Accuracy</p>
              </CardContent>
            </Card>
          </div>
          
          <div className="bg-app-gray-light rounded-lg p-8 text-center">
            <TrendingUp size={24} className="mx-auto text-app-gray mb-2" />
            <h3 className="font-medium text-foreground mb-2">Detailed Analytics Coming Soon</h3>
            <p className="text-sm text-app-gray">
              Charts, performance tracking, and detailed statistics will be available here.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
