import { tx } from "@/lib/sprache";
import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">404</h1>
        <p className="text-xl text-muted-foreground mb-4">{tx("Diese Seite gibt es nicht.", "This page does not exist.")}</p>
        <a href="/" className="text-blue-500 hover:text-blue-700 underline">
          {tx("Zur Startseite", "To the start page")}
        </a>
      </div>
    </div>
  );
};

export default NotFound;
