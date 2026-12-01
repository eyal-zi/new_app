import axios, { type AxiosRequestConfig } from 'axios';

import { env } from '@/lib/env';
import { REQUEST_TIMEOUT_MS } from '@/shared/constants';

const baseURL = env.apiUrl;
export const http = axios.create({
  baseURL,
  timeout: REQUEST_TIMEOUT_MS,
});

export const request = async <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => {
  const response = await http.request<T>({ ...config, ...options });
  return response.data;
};
