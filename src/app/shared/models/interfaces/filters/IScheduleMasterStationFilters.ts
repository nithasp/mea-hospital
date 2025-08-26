import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IScheduleMasterStationFilters extends ICommonFiltersV2 {
  hospital_uuid?: string;
  department_uuid?: string;
  station_uuid?: string;
  speciality_uuid?: string,
  schedule_status?: number[];
  plan?: number[];
  resource_status?: number[];
  hospital?: string[];
  department?: string[];
  date_range?: {
    type: string,
    date?: string,
    date_from?: string
    date_to?: string
  }
  active?: number[];
}
