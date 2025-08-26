import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IPatientAppointmenrFilter extends ICommonFiltersV2 {
  patient_uuid: string;
  visit_uuid?: string;
  parent_visit_uuid?: string;
  appointment_type?: number[];
  hospital_uuid?: string;
  department_uuid?: string;
  station_uuid?:string;
  appointment_status?: number[];
  appointment_date?: string;
}
