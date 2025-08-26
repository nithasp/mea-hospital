import { RoomTypeViewModal } from "src/app/features/restricted-features/setting/core/models/views/roomType.view";

import { BedOccupancyEnum } from "@shared/enums/admit-request.enum";
import { formatDate, formatLocalDateTime, formatTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IMasterData } from "../interfaces/base/IMasterData";
import { AdmitRequestEnumResponse, AdmitRequestWardInfo } from "../interfaces/http/IAdmitRequest";
import { IIPDDoctorPatientList } from "../interfaces/http/IIPDDoctorPatientList";
import { IWardSetupBed } from "../interfaces/http/IWardSetupBed";

import { DiagnosisViewModel } from "./examination-note.view";
import { PreOrderViewModel } from "./pre-order.view";
import { IPDAdmissionStatusTypeEnum } from "@shared/enums/ipd-admission-status-type.enum";
import { IJavaVisit, TblPatientpaymentmethod } from "../interfaces/http/IJavaVisit";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { removeDuplicate } from "@shared/functions";

export class IPDDoctorPatientListViewModel extends ConcurrencyRequestV2 {
	ward: { id: number; ward: AdmitRequestWardInfo }[];
	room: { id: number; room: RoomTypeViewModal }[];
	bed: {
		note: string;
		bed_info: IWardSetupBed;
		admission_bed_status: string;
	}[];
	bookedBed: {
		id?: number;
		note: string;
		bed_info: IWardSetupBed;
		admission_bed_status: string;
	} | null;
	patient_id: string;
	patient_uuid: string;
	patient_status: number;
	an: string | null;
	patient_name: string;
	age: number;
	date_of_birth: string;
	gender: string | null;
	doctor_uuid: string;
	doctor_name: string;
	station_uuid: string;
	station_name: string;
	admission_date: string;
	payment_type: TblPatientpaymentmethod[];
	amount: number;
	admit_status: AdmitRequestEnumResponse;
	admit_type: AdmitRequestEnumResponse;
	admission_no: number;
	npo: number;
	visit_uuid: string;
	visit_id: number;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	ipd_visit_id: number;
	ipd_visit_uuid: string;
	note: string;
	severity_status: AdmitRequestEnumResponse;
	start_date?: string;
	start_time?: string;
	is_started_treatment: boolean = false;
	isRowLoading: boolean = false;
	is_admitted: boolean;
	is_case_transferred: boolean;
	an_ref: string | null;
	current_visit_status: IMasterData | null;
	nurse_visit_status: IMasterData | null;
	doctor_visit_status: IMasterData | null;
	pre_order?: PreOrderViewModel;
	payer_type?: string | null;
	transient_patient_consultations?: any[] | null;
	admit_diagnosis: Array<DiagnosisViewModel> | null;
	consulted_doctor?: any[] | null;
	patient_consultations_list?: any[] | null;
  is_discharged: boolean;
	ipd_patient_visit: IJavaVisit | null;
	payer_type_chips: IChipSet[];

	static mapFromHttpModel(httpData: IIPDDoctorPatientList): IPDDoctorPatientListViewModel {
		const viewData = new IPDDoctorPatientListViewModel();
		const admissionDate =
			(httpData?.start_date ?? "").length > 10
				? formatDate(httpData?.start_date ?? "", "DD-MM-YYYY")
				: httpData?.start_date;
		const adTime = httpData?.start_time ? formatTime(httpData.start_time as string) : "";

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.start_date = admissionDate;
		viewData.start_time = formatTime(httpData.start_time as string);
		viewData.ward = httpData.ward_infos ?? [];
		viewData.room = httpData.room_types ?? [];
		viewData.bed = httpData.booked_beds ?? [];
		viewData.bookedBed =
			httpData.booked_beds?.find(element => element.admission_bed_status === BedOccupancyEnum.OCCUPIED) ?? null;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.patient_status = httpData.patient_status;
		viewData.an = httpData.admission_ref;
		viewData.an_ref = httpData.admission_ref ? httpData.admission_ref.substring(2) : null;
		viewData.patient_name = httpData.patient_name;
		viewData.age = httpData.age;
		viewData.date_of_birth = httpData.date_of_birth;
		viewData.gender = httpData?.gender ? httpData?.gender : null;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.station_name = httpData.station_name;
		viewData.station_uuid = httpData.station_uuid;
		viewData.doctor_name = httpData.doctor_name;
		viewData.payment_type = httpData.patient_payment_methods ?? [];
		viewData.payer_type_chips = removeDuplicate((httpData?.patient_payment_methods ?? []).map(item => {
			return { id: item?.payment_method?.id_int, value: item.orgpaymentmethodid_ulid.payment_method_short_code };
		}), "value");
		viewData.payer_type = httpData?.payer_type!;
		viewData.admit_status = httpData.admit_status;
		viewData.admission_date = admissionDate + " " + adTime;
		viewData.amount = httpData.amount;
		viewData.admission_no = httpData.admission_no;
		viewData.npo = httpData?.npo ? httpData.npo : 0;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.visit_id = httpData.visit_id;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.hospital_name = httpData.hospital_name;
		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.ipd_visit_id = httpData.ipd_visit_id;
		viewData.ipd_visit_uuid = httpData.ipd_visit_uuid;
		viewData.note = httpData.note;
		viewData.severity_status = httpData.severity_status;
		viewData.is_started_treatment = httpData.is_started_treatment;
		viewData.is_admitted = httpData.is_admitted;
		viewData.admit_type = httpData.admit_type;
		viewData.is_case_transferred = httpData.is_case_transferred;

		viewData.current_visit_status = httpData.current_visit_status;
		viewData.nurse_visit_status = httpData.nurse_visit_status;
		viewData.doctor_visit_status = httpData.doctor_visit_status;
		viewData.pre_order = httpData.pre_order
			? (PreOrderViewModel.mapFromHttpModel(httpData.pre_order) as PreOrderViewModel)
			: ({} as PreOrderViewModel);
		if (httpData.transient_patient_consultations) {
			viewData.transient_patient_consultations = httpData.transient_patient_consultations;
		}
		viewData.admit_diagnosis =
			(httpData.admit_diagnosis ?? []).map(element => DiagnosisViewModel.mapFromHttpModel(element)) ?? [];

		if (httpData.consulted_doctor) {
			viewData.consulted_doctor = httpData.consulted_doctor;
		}

		viewData.patient_consultations_list = httpData.patient_consultations_list;
    viewData.is_discharged = httpData?.admit_status?.name === IPDAdmissionStatusTypeEnum.COMPLETED;
    viewData.ipd_patient_visit = httpData.ipd_patient_visit;

		return viewData;
	}
}
