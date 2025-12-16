import { RemedyWithDetails } from '../hooks/useRemedies';

export type ProductsStackParamList = {
  ProductsMain: undefined;
  CreateRemedy: { remedy?: RemedyWithDetails } | undefined;
};

export type MoreStackParamList = {
  MoreMain: undefined;
  Profile: undefined;
  Settings: undefined;
  Notifications: undefined;
};