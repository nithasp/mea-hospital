import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IBedAdmissionInfo } from "../interfaces/http/IBedAdmissionInfo";
import { ICharges } from "../interfaces/http/ICharges";
import { IEnumData } from "../interfaces/http/IEnumData";
import { PersonDetail } from "../interfaces/http/IJavaVisit";
import { IWardRoomInfo } from "../interfaces/http/IWardRoomInfo";
import { IWardSetupBed } from "../interfaces/http/IWardSetupBed";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { Person } from "./person.view";

export class WardSetupBedViewModel extends ConcurrencyRequestV2 {
	hospital: string;
	building: string;
	floor_name: string;
	department_name: string;
	station_name: string;
	bed_duration: string;
	bed_no: string;
	bed_id: number;
	room_number: string;
	ward_id: number;
	ward_name: string;
	bed_daily_charge: ICharges;
	bed_nursing_charge: ICharges;
	bed_hospital_charge: ICharges;
	bed_other_charge: ICharges;
	bed_status: IEnumData;
	room_info: IWardRoomInfo;
	room_type: string;
	admission_info: IBedAdmissionInfo;
	person :Person

	static mapFromHttpModel(httpData: IWardSetupBed): WardSetupBedViewModel {
		const viewData = new WardSetupBedViewModel();

		viewData.id = httpData?.id;
		viewData.is_active = httpData?.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData?.created_by;
		viewData.created_by_name = httpData?.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData?.updated_by;
		viewData.updated_by_name = httpData?.updated_by_name;
		viewData.hospital = httpData?.room_info?.ward?.hospital_name;
		viewData.bed_duration = httpData?.bed_duration;
		viewData.bed_no = httpData?.bed_no;
		viewData.bed_id = httpData?.id;
		viewData.bed_daily_charge = httpData?.bed_daily_charge;
		viewData.bed_nursing_charge = httpData?.bed_nursing_charge;
		viewData.bed_hospital_charge = httpData?.bed_hospital_charge;
		viewData.bed_other_charge = httpData?.bed_other_charge;
		viewData.bed_status = httpData?.bed_status;
		viewData.room_info = httpData?.room_info ?? {};
		viewData.room_type = httpData?.room_info?.room_type?.room_type;
		viewData.room_number = httpData?.room_info?.room_number;
		viewData.ward_id = httpData?.room_info?.ward?.id;
		viewData.ward_name = httpData?.room_info?.ward?.ward_name;
		viewData.hospital = httpData?.room_info?.ward?.hospital_name;
		viewData.building = httpData?.room_info?.ward?.building_name;
		viewData.floor_name = httpData?.room_info?.ward?.floor_name;
		viewData.department_name = httpData?.room_info?.ward?.department_name;
		viewData.station_name = httpData?.room_info?.ward?.station_name;
		viewData.admission_info = httpData?.admission_info ?? {};
		viewData.person = httpData?.patientid_ulid!
		return viewData;
	}
}
