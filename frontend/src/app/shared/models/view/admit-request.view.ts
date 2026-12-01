import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import {
	AdmitRequestEnumResponse,
	AdmitRequestRoomType,
	AdmitRequestWardInfo,
	IAdmitRequest,
	IBookedBed,
	IDiagnosis,
	IPatientDetails
} from "../interfaces/http/IAdmitRequest";
import { formatLocalDate, formatLocalDateTime, formatTime, formatUTCDateAndTimeToLocal } from "@shared/functions/date.functions";
import { IWardSetupBed } from "../interfaces/http/IWardSetupBed";
import { AttachmentV2ViewModel } from "./attachementv2.view";
import { WardSetupBedViewModel } from "./ward-setup-bed.view";
import { RoomTypeViewModal } from "src/app/features/restricted-features/setting/core/models/views/roomType.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { Person } from "./person.view";
import { DATETIME_DISPLAY_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class AdmitRequestViewModel extends ConcurrencyRequestV2 {
	patient_uuid: string;
	patient_id: string;
	patient_name: string;
	profile_pic: string;
	citizen_id: string;
	employee_id: string;
	visit_id: number;
	visit_uuid: string;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	doctor_uuid: string;
	doctor_name: string;
	station_uuid: string;
	station_name: string;
	note: string;
	cancel_note: string;
	room_types: RoomTypeViewModal[];
	ward_infos: { id: number; ward: AdmitRequestWardInfo }[];
	admit_type: AdmitRequestEnumResponse;
	patient_status: number;
	severity_status: AdmitRequestEnumResponse;
	admit_status: AdmitRequestEnumResponse;
	start_date: string;
	start_time: string;
	admit_note: string;
	booked_beds: BookedBedViewModel[];
	admit_diagnosis: IDiagnosis[] | null;
	admission_ref: string | null;
	preferred_ward: IChipSet[];
	booked_ward: IChipSet[];
	patient_details: Person;

	static mapFromHttpModel(httpData: IAdmitRequest): AdmitRequestViewModel {
		try {
			const viewData = new AdmitRequestViewModel();

			viewData.id = httpData.id;
			viewData.is_active = httpData.is_active;
			viewData.created_at = httpData?.created_at
				? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a")
				: "";
			viewData.created_by = httpData.created_by;
			viewData.created_by_name = httpData.created_by_name;
			viewData.updated_at = httpData?.updated_at
				? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT)
				: "";
			viewData.updated_by = httpData.updated_by;
			viewData.updated_by_name = httpData.updated_by_name;

			viewData.patient_uuid = httpData.patient_uuid;
			viewData.patient_id = httpData.patient_id;
			viewData.patient_name = httpData.patient_name;
			viewData.profile_pic = httpData.profile_pic;
			viewData.citizen_id = httpData.citizen_id;
			viewData.employee_id = httpData.employee_id;
			viewData.visit_id = httpData.visit_id;
			viewData.visit_uuid = httpData.visit_uuid;
			viewData.hospital_uuid = httpData.hospital_uuid;
			viewData.hospital_name = httpData.hospital_name;
			viewData.department_uuid = httpData.department_uuid;
			viewData.department_name = httpData.department_name;
			viewData.doctor_uuid = httpData.doctor_uuid;
			viewData.doctor_name = httpData.doctor_name;
			viewData.station_uuid = httpData.station_uuid;
			viewData.station_name = httpData.station_name;
			viewData.note = httpData.note;
			viewData.cancel_note = httpData.cancel_note;
			viewData.room_types = httpData?.room_types?.map(row => RoomTypeViewModal.mapFromHttpModel(row?.room));
			viewData.ward_infos = httpData.ward_infos ?? [];
			viewData.preferred_ward = viewData.ward_infos.map(x => ({ id: x.ward.id, value: x.ward.ward_name }));
			viewData.admit_type = httpData.admit_type ?? {};
			viewData.patient_status = httpData.patient_status;
			viewData.severity_status = httpData.severity_status ?? {};
			viewData.admit_status = httpData.admit_status ?? {};
			viewData.start_date = formatUTCDateAndTimeToLocal(httpData?.start_date,httpData?.start_time)[0]
			viewData.start_time = formatUTCDateAndTimeToLocal(httpData?.start_date,httpData?.start_time)[1];
			viewData.admit_note = httpData.admit_note;
			viewData.booked_beds = httpData?.booked_beds?.map(_x => BookedBedViewModel.mapFromHttpModel(_x)) ?? [];
			viewData.booked_ward = viewData.booked_beds.map(x => ({ id: x.bed_info.ward_id, value: x.bed_info.ward_name }));
			viewData.admit_diagnosis = httpData.admit_diagnosis;
			viewData.admission_ref = httpData?.admission_ref;
			viewData.patient_details = Person.mapFromJavaPersonDetail(httpData.patient_details);
			return viewData;
		} catch (err) {
			throw new Error("error is here");
		}
	}
}

export class BookedBedViewModel extends ConcurrencyRequestV2 {
	note: string;
	bed_info: WardSetupBedViewModel;
	images: AttachmentV2ViewModel;

	static mapFromHttpModel(httpData: IBookedBed): BookedBedViewModel {
		const viewData = new BookedBedViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData?.created_by;
		viewData.created_by_name = httpData?.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.note = httpData.note;
		viewData.bed_info = WardSetupBedViewModel.mapFromHttpModel(httpData?.bed_info);
		viewData.images = httpData.images ? AttachmentV2ViewModel.mapFromHttpModel(httpData.images) : ({} as any);

		return viewData;
	}
}
