/**
 * Represents a person in the organization.
 */
export interface Person {
  id: string;
  name: string;
  title?: string;
  superiorId?: string;
  tags: string[];
}

/**
 * Represents the tree data structure for visualization.
 */
export interface TreeData {
  id: string;
  name: string;
  title?: string;
  tags: string[];
  children: TreeData[];
}

/**
 * Generic API response wrapper.
 */
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}
