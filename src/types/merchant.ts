export type Merchant = {
    id: number;
    companyId: number;
    merchantId: string;
    name: string;
    email: string;
    address: string;
    city: string;
    county: string;
    state: string;
    country: string;
    phoneNumber: string;
    website: string;
    merchantStatus: string;
    company?: {
      id: number;
      name: string;
      email: string;
      phoneNumber: string;
    };
    users?: {
      id: number;
      username: string;
      name: string;
      email: string;
      phoneNumber: string;
    }[];};

export type MerchantScreenProps = {
  token: string;
};