export type LoginState = {
  email: string;
  password: string;
  isSubmitting: boolean;
  isResetEmailSent: boolean;
  errorMessage: string | null;
};

export const initialLoginState: LoginState = {
  email: '',
  password: '',
  isSubmitting: false,
  isResetEmailSent: false,
  errorMessage: null,
};

export type LoginAction =
  | { type: 'set_field'; field: keyof LoginState; value: LoginState[keyof LoginState] }
  | { type: 'patch'; patch: Partial<LoginState> };

export function loginReducer(state: LoginState, action: LoginAction): LoginState {
  switch (action.type) {
    case 'set_field':
      return { ...state, [action.field]: action.value };
    case 'patch':
      return { ...state, ...action.patch };
    default:
      return state;
  }
}
