import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IPatientOrderOutlet extends IConcurrencyRequestV2 {
	id: number;
	outlet_id: string;
	outlet_name: string;
	is_active: number;
}


export interface IPatientOrderStationOutlet extends IConcurrencyRequestV2{
  is_station_sub_stock: boolean;
  mso_facility_resource: IFacilityResource;
}

export interface IFacilityResource {
  id: string;
  id_ulid: string;
  title: string;
}
