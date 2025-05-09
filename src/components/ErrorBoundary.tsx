"use client";

import React from "react";
import { toast } from "sonner";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
    toast.error("Bir hata oluştu. Lütfen sayfayı yenileyin.");
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center p-8 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-red-600 mb-4">
              Bir Hata Oluştu
            </h2>
            <p className="text-gray-600 mb-4">
              Üzgünüz, bir şeyler ters gitti. Lütfen sayfayı yenileyin veya daha
              sonra tekrar deneyin.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-daiet-orange text-white px-4 py-2 rounded-md hover:bg-daiet-green transition"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
