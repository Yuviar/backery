let timer = null;

export const toastState = $state({
  message: '',
  visible: false
});

export function showToast(message) {
  toastState.message = message;
  toastState.visible = true;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    toastState.visible = false;
  }, 3800);
}
