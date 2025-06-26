// Simple toast implementation for AdminReferrals page
export interface ToastMessage {
  title?: string
  description?: string
  variant?: "default" | "destructive"
}

export function toast(message: ToastMessage) {
  // Simple console-based implementation for now
  if (message.variant === "destructive") {
    console.error(`Error: ${message.title || message.description}`);
  } else {
    console.log(`Success: ${message.title || message.description}`);
  }
  
  // You can integrate with a proper toast library here
  return {
    id: Date.now().toString(),
    dismiss: () => {},
    update: () => {}
  };
}

export function useToast() {
  return {
    toast,
    dismiss: () => {},
    toasts: []
  };
}