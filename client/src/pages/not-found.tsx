import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center border border-destructive/20">
            <AlertTriangle className="w-10 h-10 text-destructive" />
          </div>
        </div>
        
        <h1 className="text-4xl font-display font-bold text-foreground">404</h1>
        <p className="text-xl text-muted-foreground">
          The page you are looking for has vanished into the digital void.
        </p>
        
        <div className="pt-4">
          <Link href="/" className="inline-block w-full">
            <Button className="w-full h-12 text-lg">
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
