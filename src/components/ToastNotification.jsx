import { Toaster } from 'react-hot-toast';

// Centralized toast portal — themed to match the rest of the UI.
export default function ToastNotification() {
  return (
    <Toaster
      position="top-center"
      gutter={8}
      toastOptions={{
        duration: 3000,
        style: {
          background: 'rgba(15, 8, 32, 0.95)',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          fontFamily: 'Poppins, sans-serif',
          fontWeight: 600,
          padding: '12px 18px',
          boxShadow: '0 10px 40px -10px rgba(168,85,247,0.4)',
        },
        success: {
          iconTheme: { primary: '#22c55e', secondary: '#08020f' },
        },
        error: {
          iconTheme: { primary: '#ef4444', secondary: '#08020f' },
        },
      }}
    />
  );
}
