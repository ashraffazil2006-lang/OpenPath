/**
 * Reads a human-friendly message from an Axios error.
 */
export function getApiErrorMessage(error, fallbackMessage = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.code === 'ERR_NETWORK') {
    return 'We could not reach the OpenPath server. Please make sure the backend is running.';
  }

  if (error?.code === 'ECONNABORTED') {
    return 'The server took too long to respond. Please try again.';
  }

  return fallbackMessage;
}

/**
 * Reads field-level validation errors returned by Spring Boot.
 * Example: { email: "Please enter a valid email address." }
 */
export function getApiFieldErrors(error) {
  return error?.response?.data?.fieldErrors || {};
}
