export interface IEnumV2 {
  id: number;
  name: string;
  name_local: string | null;
  sequence: number;
  enum_type: string;
  is_active: number;
  created_at: string;
  created_by: string;
  created_by_name: string;
  updated_at?: string;
  updated_by?: string;
  updated_by_name?: string;
  deleted_at?: string;
  deleted_by?: string;
  deleted_by_name?: string;
}
