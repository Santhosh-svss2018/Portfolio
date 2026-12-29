export default function ToastContainer({ toasts }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="toast"
          style={
            toast.leaving
              ? {
                  opacity: 0,
                  transform: 'translateX(100%)',
                  transition: 'all 0.3s ease'
                }
              : undefined
          }
        >
          <span style={{ color: 'var(--primary)' }}>{toast.icon}</span>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
