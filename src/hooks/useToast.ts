import Toast from 'react-native-toast-message';

export const useToast = () => {
  const showSuccess = (message: string, title: string = 'Succès') => {
    Toast.show({
      type: 'success',
      text1: title,
      text2: message,
      position: 'top',
      visibilityTime: 3000
    });
  };

  const showError = (message: string, title: string = 'Erreur') => {
    Toast.show({
      type: 'error',
      text1: title,
      text2: message,
      position: 'top',
      visibilityTime: 4000
    });
  };

  const showInfo = (message: string, title: string = 'Information') => {
    Toast.show({
      type: 'info',
      text1: title,
      text2: message,
      position: 'top',
      visibilityTime: 3000
    });
  };

  const showWarning = (message: string, title: string = 'Attention') => {
    Toast.show({
      type: 'warning',
      text1: title,
      text2: message,
      position: 'top',
      visibilityTime: 3500
    });
  };

  return {
    showSuccess,
    showError,
    showInfo,
    showWarning
  };
};