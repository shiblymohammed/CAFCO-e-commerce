
import { getSession } from "next-auth/react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export class ApiClientError extends Error {
  constructor(
    public statusCode: number,
    public error: ApiError,
  ) {
    super(error.message);
    this.name = "ApiClientError";
  }
}

// Type for request interceptor
type RequestInterceptor = (config: RequestInit) => RequestInit | Promise<RequestInit>;

// Type for response interceptor
type ResponseInterceptor = (response: Response) => Response | Promise<Response>;

// Interceptor storage
const requestInterceptors: RequestInterceptor[] = [];
const responseInterceptors: ResponseInterceptor[] = [];

/**
 * Add a request interceptor
 */
export function addRequestInterceptor(interceptor: RequestInterceptor): void {
  requestInterceptors.push(interceptor);
}

/**
 * Add a response interceptor
 */
export function addResponseInterceptor(interceptor: ResponseInterceptor): void {
  responseInterceptors.push(interceptor);
}

/**
 * Default request interceptor to add auth token from NextAuth Session
 */
addRequestInterceptor(async (config) => {
  const session = await getSession();
  const token = session?.accessToken;

  if (token && !config.headers) {
    config.headers = {};
  }
  if (token && config.headers) {
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Default response interceptor
 */
addResponseInterceptor(async (response) => {
  return response;
});

/**
 * Retry configuration
 */
interface RetryConfig {
  maxRetries: number;
  retryDelay: number;
  retryableStatuses: number[];
}

const defaultRetryConfig: RetryConfig = {
  maxRetries: 3,
  retryDelay: 1000, // 1 second
  retryableStatuses: [408, 429, 500, 502, 503, 504],
};

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Check if error is retryable
 */
function isRetryable(statusCode: number, config: RetryConfig): boolean {
  return config.retryableStatuses.includes(statusCode);
}

/**
 * Makes an API request with automatic error handling, interceptors, and retry logic
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  retryConfig: Partial<RetryConfig> = {},
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = { ...defaultRetryConfig, ...retryConfig };

  const defaultHeaders: HeadersInit = {
    "Content-Type": "application/json",
  };

  let requestConfig: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  // Apply request interceptors
  for (const interceptor of requestInterceptors) {
    requestConfig = await interceptor(requestConfig);
  }

  let lastError: ApiClientError | null = null;
  let attempt = 0;

  while (attempt <= config.maxRetries) {
    try {
      const response = await fetch(url, requestConfig);

      // Apply response interceptors
      let interceptedResponse = response;
      for (const interceptor of responseInterceptors) {
        interceptedResponse = await interceptor(interceptedResponse);
      }

      if (!interceptedResponse.ok) {
        let error: ApiError;
        try {
          const errorData = await interceptedResponse.json();
          error = errorData.error || {
            code: "UNKNOWN_ERROR",
            message: "An unexpected error occurred",
          };
        } catch {
          error = {
            code: "NETWORK_ERROR",
            message: `Request failed with status ${interceptedResponse.status}`,
          };
        }

        const apiError = new ApiClientError(interceptedResponse.status, error);

        // Check if we should retry
        if (attempt < config.maxRetries && isRetryable(interceptedResponse.status, config)) {
          lastError = apiError;
          attempt++;
          await sleep(config.retryDelay * attempt); // Exponential backoff
          continue;
        }

        throw apiError;
      }

      // Handle 204 No Content
      if (interceptedResponse.status === 204) {
        return {} as T;
      }

      return await interceptedResponse.json();
    } catch (error) {
      if (error instanceof ApiClientError) {
        // Check if we should retry network errors
        if (attempt < config.maxRetries && error.statusCode === 0) {
          lastError = error;
          attempt++;
          await sleep(config.retryDelay * attempt);
          continue;
        }
        throw error;
      }

      // Handle unexpected errors
      const networkError = new ApiClientError(0, {
        code: "NETWORK_ERROR",
        message: error instanceof Error ? error.message : "Network request failed",
      });

      if (attempt < config.maxRetries) {
        lastError = networkError;
        attempt++;
        await sleep(config.retryDelay * attempt);
        continue;
      }

      throw networkError;
    }
  }

  // If we exhausted all retries, throw the last error
  throw lastError || new ApiClientError(0, {
    code: "MAX_RETRIES_EXCEEDED",
    message: "Maximum retry attempts exceeded",
  });
}

/**
 * API Client class with all endpoint methods
 */
export class ApiClient {
  static async logout(token: string) {
    return request<void>("/v1/auth/logout/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  // Products
  static async getProducts(filters?: any) {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const queryString = params.toString();
    return request<any>(`/v1/products/${queryString ? `?${queryString}` : ''}`);
  }

  static async getProductBySlug(slug: string) {
    return request<any>(`/v1/products/${slug}/`);
  }

  // Collections
  static async getCollections() {
    return request<any[]>("/v1/collections/");
  }

  static async getCollectionBySlug(slug: string) {
    return request<any>(`/v1/collections/${slug}/`);
  }

  // Categories
  static async getCategories(collectionId?: string) {
    const params = collectionId ? `?collection=${collectionId}` : '';
    return request<any[]>(`/v1/categories/${params}`);
  }

  static async getCategoryBySlug(slug: string) {
    return request<any>(`/v1/categories/${slug}/`);
  }

  // Brands
  static async getBrands() {
    return request<any[]>("/v1/brands/");
  }

  static async getBrandBySlug(slug: string) {
    return request<any>(`/v1/brands/${slug}/`);
  }

  // Offers
  static async getOffers() {
    return request<any[]>("/v1/offers/");
  }

  static async getOfferById(id: string) {
    return request<any>(`/v1/offers/${id}/`);
  }

  // Blog
  static async getBlogPosts(page?: number) {
    const params = page ? `?page=${page}` : '';
    return request<any>(`/v1/blog/${params}`);
  }

  static async getBlogPostBySlug(slug: string) {
    return request<any>(`/v1/blog/${slug}/`);
  }

  // Orders
  static async createOrder(orderData: any, token: string) {
    return request<any>("/v1/orders/create/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(orderData),
    });
  }

  static async getOrders(token: string) {
    return request<any[]>("/v1/orders/", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  static async getOrderById(id: string, token: string) {
    return request<any>(`/v1/orders/${id}/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  // Contact
  static async submitContactForm(data: any) {
    return request<void>("/v1/contact/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // User Profile
  static async getUserProfile() {
    return request<any>("/v1/users/profile/");
  }

  static async updateUserProfile(data: any) {
    return request<any>("/v1/users/profile/", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  static async lookupPincode(pincode: string) {
    return request<any>(`/v1/pincode/${pincode}/`);
  }
}
