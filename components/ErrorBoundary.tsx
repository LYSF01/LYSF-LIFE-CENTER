
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Beklenmedik bir hata oluştu.";
      const rawMessage = this.state.error?.message || "";
      
      if (rawMessage.includes('Missing or insufficient permissions') || rawMessage.includes('permission-denied') || rawMessage.includes('PERMISSION_DENIED')) {
        errorMessage = "Bu işlemi gerçekleştirmek için gerekli veritabanı izni bulunmuyor veya oturum kapatılmış olabilir. Lütfen sayfanızı yenileyin ya da yönetici ile iletişime geçin.";
      } else {
        try {
          const parsed = JSON.parse(rawMessage);
          if (parsed.error && (parsed.error.includes('Missing or insufficient permissions') || parsed.error.includes('permission-denied'))) {
            errorMessage = "Bu işlemi gerçekleştirmek için yetkiniz bulunmuyor. Lütfen yönetici ile iletişime geçin.";
          }
        } catch (e) {
          // Not a JSON error
        }
      }

      return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 font-['Plus_Jakarta_Sans']">
          <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-[2.5rem] p-10 text-center space-y-8">
            <div className="w-20 h-20 bg-rose-500/20 rounded-3xl flex items-center justify-center mx-auto text-rose-500">
              <AlertTriangle size={40} />
            </div>
            
            <div className="space-y-4">
              <h1 className="text-3xl font-black italic text-white tracking-tighter">Sistem Hatası</h1>
              <p className="text-slate-400 text-sm leading-relaxed">
                {errorMessage}
              </p>
              {this.state.error && (
                <div className="p-4 bg-black/40 rounded-2xl text-left overflow-hidden">
                  <p className="text-[10px] font-mono text-rose-400 break-all">
                    {this.state.error.message.substring(0, 200)}
                    {this.state.error.message.length > 200 ? '...' : ''}
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => window.location.reload()}
                className="flex items-center justify-center gap-2 py-4 bg-white/10 text-white rounded-2xl font-bold text-xs hover:bg-white/20 transition-all border border-white/10"
              >
                <RefreshCw size={16} />
                Yeniden Dene
              </button>
              <button
                onClick={this.handleReset}
                className="flex items-center justify-center gap-2 py-4 bg-indigo-500 text-white rounded-2xl font-bold text-xs hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20"
              >
                <Home size={16} />
                Ana Sayfa
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
