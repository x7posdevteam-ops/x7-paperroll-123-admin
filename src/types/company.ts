export type Company = {
    id: number;
    name: string;
    email: string;
    address: string;
    city: string;
    county: string;
    state: string;
    country: string;
    phoneNumber: string;
    website: string;
    companyStatus: string;
    merchants?: {
      id: number;
      merchantId: string;
      name: string;
      email: string;
      phoneNumber: string;
    }[];
  }