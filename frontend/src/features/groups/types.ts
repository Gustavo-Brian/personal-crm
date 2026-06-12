export interface Group {
  id: number; name: string; color: string; icon?: string;
  contactCount: number; createdAt: string;
  description?: string;
  relevanceLevel?: number;
  isTemporary?: boolean;
  expiresAt?: string;
}
