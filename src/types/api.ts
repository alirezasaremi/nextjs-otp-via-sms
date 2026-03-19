export type ZodIssue = {
  path: (string | number)[];
  message: string;
  code: string;
};

export type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
};

export type ApiError = {
  success: false;
  message: string;
  issue?: ZodIssue[];
};

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// type guard
export const isSuccess = <T>(r: ApiResponse<T>): r is ApiSuccess<T> => r.success === true;
export const isError = <T>(r: ApiResponse<T>): r is ApiError => r.success === false;
