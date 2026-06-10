import { UserSubscription } from '@/models';

export type ProfileState = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  deletePassword: string;
  isSubmitting: boolean;
  isDeleting: boolean;
  isDeleteDialogOpen: boolean;
  errorMessage: string | null;
  subscription: UserSubscription | null;
  isLoadingSubscription: boolean;
  apiToken: string | null;
  isGeneratingToken: boolean;
};

export const initialProfileState: ProfileState = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
  deletePassword: '',
  isSubmitting: false,
  isDeleting: false,
  isDeleteDialogOpen: false,
  errorMessage: null,
  subscription: null,
  isLoadingSubscription: false,
  apiToken: null,
  isGeneratingToken: false,
};

export type ProfileAction =
  | { type: 'set_field'; field: keyof ProfileState; value: ProfileState[keyof ProfileState] }
  | { type: 'patch'; patch: Partial<ProfileState> }
  | { type: 'reset_password_form' }
  | { type: 'open_delete_dialog' }
  | { type: 'close_delete_dialog' };

export function profileReducer(state: ProfileState, action: ProfileAction): ProfileState {
  switch (action.type) {
    case 'set_field':
      return { ...state, [action.field]: action.value };
    case 'patch':
      return { ...state, ...action.patch };
    case 'reset_password_form':
      return {
        ...state,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        errorMessage: null,
      };
    case 'open_delete_dialog':
      return { ...state, isDeleteDialogOpen: true };
    case 'close_delete_dialog':
      return { ...state, isDeleteDialogOpen: false, deletePassword: '' };
    default:
      return state;
  }
}
