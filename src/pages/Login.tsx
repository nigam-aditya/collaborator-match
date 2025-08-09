import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface LoginProps {
  onLogin: () => void;
}

const Login = ({ onLogin }: LoginProps) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate login delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (username === "testuser" && password === "testpeermatch") {
      onLogin();
    } else {
      alert("Invalid credentials. Please use testuser/testpeermatch");
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen font-domine">
      {/* Modern Floating Background Elements */}
      <div className="floating-elements">
        <div className="element-1"></div>
        <div className="element-2"></div>
        <div className="element-3"></div>
      </div>
      
      <div className="min-h-screen flex items-center justify-center px-8">
        <div className="simple-card p-12 rounded-3xl max-w-md w-full">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold mb-4 text-foreground font-domine">
              Academic Platform
            </h1>
            <p className="text-muted-foreground text-lg">
              Please sign in to continue
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">
                Username
              </label>
              <Input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="simple-input"
                placeholder="Enter username"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="simple-input"
                placeholder="Enter password"
                required
              />
            </div>
            
            <Button
              type="submit"
              className="w-full simple-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="spinner"></div>
                  Signing in...
                </div>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>
          
          <div className="mt-8 p-4 bg-muted/20 rounded-xl text-center">
            <p className="text-sm text-muted-foreground">
              Test credentials:<br />
              <span className="font-medium">testuser / testpeermatch</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;