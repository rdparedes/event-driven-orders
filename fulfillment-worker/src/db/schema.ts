// Re-export schema from common package for use in this service
export * from '@edo/common';

// Default export for backward compatibility with existing imports
import { orders } from '@edo/common';
export default orders;
