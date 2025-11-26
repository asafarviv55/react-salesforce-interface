import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Types
export interface Lead {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company: string;
  jobTitle?: string;
  status: string;
  source: string;
  leadScore: number;
  industry: string;
  estimatedBudget?: number;
  notes?: string;
  assignedToUserId?: number;
  createdDate: string;
  lastContactedDate?: string;
  isConverted: boolean;
}

export interface Account {
  id: number;
  name: string;
  accountType: string;
  industry: string;
  website?: string;
  phone?: string;
  billingStreet?: string;
  billingCity?: string;
  billingState?: string;
  billingPostalCode?: string;
  billingCountry?: string;
  numberOfEmployees?: number;
  annualRevenue?: number;
  description?: string;
  ownerId?: number;
  territoryId?: number;
  createdDate: string;
}

export interface Contact {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  title?: string;
  accountId: number;
  department?: string;
  mailingStreet?: string;
  mailingCity?: string;
  mailingState?: string;
  mailingPostalCode?: string;
  mailingCountry?: string;
  createdDate: string;
}

export interface Opportunity {
  id: number;
  name: string;
  accountId: number;
  stage: string;
  probability: number;
  amount: number;
  closeDate?: string;
  type: string;
  leadSource: string;
  ownerId?: number;
  primaryContactId?: number;
  description?: string;
  nextSteps?: string;
  isClosed: boolean;
  isWon: boolean;
  createdDate: string;
}

export interface Activity {
  id: number;
  subject: string;
  type: string;
  status: string;
  priority: string;
  dueDate?: string;
  description?: string;
  relatedToType?: string;
  relatedToId?: number;
  assignedToUserId?: number;
  completedDate?: string;
  createdDate: string;
}

export interface CrmTask {
  id: number;
  subject: string;
  status: string;
  priority: string;
  dueDate?: string;
  description?: string;
  relatedToType?: string;
  relatedToId?: number;
  assignedToUserId?: number;
  completedDate?: string;
  createdDate: string;
}

export interface Product {
  id: number;
  name: string;
  productCode: string;
  description?: string;
  unitPrice: number;
  isActive: boolean;
  family?: string;
  createdDate: string;
}

export interface Quote {
  id: number;
  name: string;
  opportunityId: number;
  status: string;
  expirationDate?: string;
  subtotal: number;
  discount: number;
  totalPrice: number;
  description?: string;
  createdDate: string;
}

export interface SalesForecast {
  id: number;
  name: string;
  forecastPeriod: string;
  amount: number;
  probability: number;
  ownerId?: number;
  territoryId?: number;
  createdDate: string;
}

export interface Territory {
  id: number;
  name: string;
  description?: string;
  parentTerritoryId?: number;
  createdDate: string;
}

export interface Commission {
  id: number;
  userId: number;
  opportunityId: number;
  amount: number;
  commissionRate: number;
  status: string;
  paidDate?: string;
  createdDate: string;
}

// Generic CRUD functions
const createCrud = <T>(endpoint: string) => ({
  getAll: () => api.get<T[]>(`/${endpoint}`),
  getById: (id: number) => api.get<T>(`/${endpoint}/Details/${id}`),
  create: (data: Partial<T>) => api.post<T>(`/${endpoint}/Create`, data),
  update: (id: number, data: Partial<T>) => api.post<T>(`/${endpoint}/Edit/${id}`, data),
  delete: (id: number) => api.post(`/${endpoint}/Delete/${id}`),
});

// API Services
export const leadsApi = createCrud<Lead>('Leads');
export const accountsApi = createCrud<Account>('Accounts');
export const contactsApi = createCrud<Contact>('Contacts');
export const opportunitiesApi = createCrud<Opportunity>('Opportunities');
export const activitiesApi = createCrud<Activity>('Activities');
export const tasksApi = createCrud<CrmTask>('Tasks');
export const productsApi = createCrud<Product>('Products');
export const quotesApi = createCrud<Quote>('Quotes');
export const salesForecastsApi = createCrud<SalesForecast>('SalesForecasts');
export const territoriesApi = createCrud<Territory>('Territories');
export const commissionsApi = createCrud<Commission>('Commissions');

export default api;
