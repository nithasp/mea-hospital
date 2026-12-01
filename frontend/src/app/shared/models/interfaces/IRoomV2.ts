export interface IRoomV2 {
  id_ulid: string;
  id: string;
  title: string;
  note: string | null;
  resource_container_type: IResourceContainer;
  room_container_category: IResourceContainer;
  locationid_ulid: ILocationV2;
  parentcontainerid_ulid:  null;
  record_version: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: string | null;
  user_agent: string;
  created_by: string;
  updated_by: string;
  deleted_by: string | null;
  room_number: string;
  is_active:  boolean;
}

export interface ILocationV2 {
  id_ulid: string;
  id: string;
  msoid_ulid: IMso;
  // parentmsolocationid_ulid: ILocationV2 | null; //  Type instantiation is excessively deep and possibly infinite.
  title: string;
  description: string | null;
  note: string | null;
  location_type:  IResourceContainer;
  built_date: string | null;
  record_version: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: string | null;
  user_agent: string;
  created_by: string;
  updated_by: string;
  deleted_by: string | null;
}

export interface IResourceContainer {
  id: number;
  med_type:string;
  med_label:  string;
  med_thai_label: string;
  person_title_sex_id:  null;
  record_version: number;
  created_at: Date;
  updated_at: Date | null;
  deleted_at: string | null;
  user_agent: string | null;
  created_by: string | null;
  updated_by: string | null;
  deleted_by: string | null;
}

export interface IMso {
  id_ulid: string;
  organizationid_ulid:  IOrganization;
  id: string;
  title: string;
  logodocid_ulid: string | null;
  note: string | null;
  mso_category: IResourceContainer;
  mso_type:IResourceContainer;
  mso_dept_type:  IResourceContainer;
  mso_size:IResourceContainer;
  parent_mso_type: string | null;
  parentmsoid_ulid: string | null;
  tax_id:  null;
  reg_no:  string;
  is_active:  boolean;
  last_active_datetime:  null;
  bed_capacity: string | null;
  start_date: string | null;
  website: string | null;
  email: string;
  social_media_id: string;
  country_code: string;
  phone_num:  string;
  auto_charge: boolean;
  auto_charge_type:   string;
  auto_charge_fee: string | null;
  record_version: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: string | null;
  user_agent: string;
  created_by: string | null;
  updated_by: string;
  deleted_by: string | null;
}

export interface IOrganization {
  id_ulid: string;
  id: string;
  title: string;
  note: string;
  tax_id:  string;
  start_date: string | null;
  website: string;
  social_media_id: string;
  email: string;
  phone: string | null;
  record_version: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: string | null;
  user_agent: string;
  created_by: string | null;
  updated_by: string;
  deleted_by: string | null;
}
