import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IPatientOrderFavoriteFilter extends ICommonFiltersV2 {
  created_by?: string;
}

export interface IPlacedOrderSheetFilter extends ICommonFiltersV2 {
  admission_id: number |null;
	admission_ref: string | null;
  admission_number?: number | null;
  patient_uuid?: string;
  doctor_uuid?: string;
  order_type?:number
}
