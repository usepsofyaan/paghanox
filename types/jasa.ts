export type JasaOrderStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "in_progress"
  | "completed";

export type JasaCategory = {
  id: string;
  name: string;
};

export type JasaService = {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  priceFrom: number;
  providerId: string;
  providerName: string;
  status: "active" | "inactive";
  createdAt: number;
  orders?: number;
};

export type JasaProvider = {
  id: string;
  displayName: string;
  area: string;
  serviceCategoryIds: string[];
  active: boolean;
  rating?: number;
  completedJobs?: number;
};

export type JasaOrder = {
  id: string;
  serviceId: string;
  serviceName: string;
  categoryId: string;
  customerId: string;
  customerName: string;
  providerId: string;
  providerName: string;
  priceFrom: number;
  address: string;
  schedule: string;
  notes: string;
  status: JasaOrderStatus;
  createdAt: number;
  updatedAt: number;
};
