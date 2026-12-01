import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface ORRequestFilter extends ICommonFiltersV2 {
	is_active?: number;
	id?: string;
  or_request_status?: string[];
  preferred_date?: {type:string; date: string};
  surgeon_uuid?: string;
  room_id?: number;
  appointment_type?: number[];
  patient_type?: string[];
  or_request_type?: string[];
}