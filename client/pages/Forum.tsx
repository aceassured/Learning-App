import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Forum() {
  return (
    <Layout>
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h1 className="text-xl font-semibold">Community Forum</h1>
          <Button size="sm" className="bg-app-navy hover:bg-app-navy-light">
            <Plus size={16} className="mr-1" />
            New Post
          </Button>
        </div>
        
        <div className="p-4 text-center">
          <div className="bg-app-gray-light rounded-lg p-8">
            <h3 className="font-medium text-foreground mb-2">Forum Coming Soon</h3>
            <p className="text-sm text-app-gray">
              Community features will be available here where you can share questions, notes, and study tips.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
