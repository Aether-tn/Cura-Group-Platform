export interface ApiPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
  meta?: {
    message?: string;
    pagination?: ApiPaginationMeta;
  };
}
