export type RegisterState = {
  email: string;
  password: string;
  confirmPassword: string;
  isSubmitting: boolean;
  errorMessage: string | null;
};

export const initialRegisterState: RegisterState = {
  email: '',
  password: '',
  confirmPassword: '',
  isSubmitting: false,
  errorMessage: null,
};

export type RegisterAction =
  | { type: 'set_field'; field: keyof RegisterState; value: RegisterState[keyof RegisterState] }
  | { type: 'patch'; patch: Partial<RegisterState> };

export function registerReducer(state: RegisterState, action: RegisterAction): RegisterState {
  switch (action.type) {
    case 'set_field':
      return { ...state, [action.field]: action.value };
    case 'patch':
      return { ...state, ...action.patch };
    default:
      return state;
  }
}
