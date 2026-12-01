import { RoomTypeViewModal } from "src/app/features/restricted-features/setting/core/models/views/roomType.view";

import { concatDateTime, formatLocalDate, formatLocalDateTime } from "@shared/functions";

import { IAdmitRequest } from "../interfaces/http/IAdmitRequest";

import { EnumV2ViewModel } from "./enum-v2.view";
import { PreOrderViewModel } from "./pre-order.view";
import { TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import {
	ConcurrencyRequestV2CamelCaseViewModel,
	IConcurrencyRequestV2CamelCaseViewModel
} from "./concurrency-request-v-2-camel-case.view";

export interface IOpdDoctorAdmitRequestView extends IConcurrencyRequestV2CamelCaseViewModel {
	patientUuid: string | null;
	patientId: string | null;
	patientName: string | null;
	profilePic: string | null;
	citizenId: string | null;
	employeeId: string | null;
	visitId: number | null;
	visitUuid: string | null;
	hospitalUuid: string | null;
	hospitalName: string | null;
	departmentUuid: string | null;
	departmentName: string | null;
	doctorUuid: string | null;
	doctorName: string | null;
	stationUuid: string | null;
	stationName: string | null;
	note: string | null;
	cancelNote: string | null;
	roomTypes: RoomTypeViewModal[];
	wardInfos: { id: number | null; ward: Ward | null }[] | null;
	admitType: EnumV2ViewModel | null;
	patientStatus: number | null;
	severityStatus: EnumV2ViewModel | null;
	admitStatus: EnumV2ViewModel | null;
	startDate: string | null;
	startTime: string | null;
	isActive: number | null;
	admitNote: string | null;
	bookedBeds: any[] | null;
	admitDiagnosis: Array<IDiagnosis> | null;
	pre_order: PreOrderViewModel | null;
}

interface Ward {
	id: number;
	wardName: string;
	hospitalUuid: string;
	hospitalName: string;
	buildingUuid: string;
	buildingName: string;
	floorUuid: string;
	floorName: string;
	departmentUuid: string;
	departmentName: string;
	stationUuid: string;
	stationName: string;
	note: string;
}

export interface IDiagnosis {
	admissionRequestId: number;
	masMedicalCodeParentId: number;
	masMedicalCodeParentCodeName: string;
	masMedicalCodeParentCodeId: string;
	masMedicalCodeChildRegionalName: string;
	masMedicalCodeChildEnglishName: string;
	masMedicalCodeChildId: number;
	masMedicalCodeChildCodeId: string;
}

export class OpdDoctorAdmitRequestView implements IOpdDoctorAdmitRequestView {
	patientUuid: string | null;
	patientId: string | null;
	patientName: string | null;
	profilePic: string | null;
	citizenId: string | null;
	employeeId: string | null;
	visitId: number | null;
	visitUuid: string | null;
	hospitalUuid: string | null;
	hospitalName: string | null;
	departmentUuid: string | null;
	departmentName: string | null;
	doctorUuid: string | null;
	doctorName: string | null;
	stationUuid: string | null;
	stationName: string | null;
	note: string | null;
	cancelNote: string | null;
	roomTypes: RoomTypeViewModal[];
	wardInfos: { id: number | null; ward: Ward | null }[] | null;
	admitType: EnumV2ViewModel | null;
	patientStatus: number | null;
	severityStatus: EnumV2ViewModel | null;
	admitStatus: EnumV2ViewModel | null;
	startDate: string | null;
	startTime: string | null;
	isActive: number | null;
	admitNote: string | null;
	bookedBeds: any[] | null;
	admitDiagnosis: IDiagnosis[] | null;
	id: number;
	reason: string[] | null;
	status: string | null;
	createdAt: string | null;
	createdBy: string | null;
	createdByName: string | null;
	updatedAt: string | null;
	updatedBy: string | null;
	updatedByName: string | null;
	deletedAt: string | null;
	deletedBy: string | null;
	deletedByName: string | null;
	pre_order: PreOrderViewModel | null;

	static mapFromHttpModel(httpData: IAdmitRequest[]): IOpdDoctorAdmitRequestView[] {
		return httpData.map(data => {
			const viewData = new OpdDoctorAdmitRequestView();
			const concurrencyRequestData = ConcurrencyRequestV2CamelCaseViewModel.mapFromHttpModel(data);

			viewData.patientUuid = data.patient_uuid;
			viewData.patientId = data.patient_id;
			viewData.patientName = data.patient_name;
			viewData.profilePic = data.profile_pic;
			viewData.citizenId = data.citizen_id;
			viewData.employeeId = data.employee_id;
			viewData.visitId = data.visit_id;
			viewData.visitUuid = data.visit_uuid;
			viewData.hospitalUuid = data.hospital_uuid;
			viewData.hospitalName = data.hospital_name;
			viewData.departmentUuid = data.department_uuid;
			viewData.departmentName = data.department_name;
			viewData.doctorUuid = data.doctor_uuid;
			viewData.doctorName = data.doctor_name;
			viewData.stationUuid = data.station_uuid;
			viewData.stationName = data.station_name;
			viewData.note = data.note;
			viewData.cancelNote = data.cancel_note;
			viewData.roomTypes = data?.room_types?.map(row => RoomTypeViewModal.mapFromHttpModel(row.room));
			viewData.wardInfos =
				data.ward_infos?.map(wi => ({
					id: wi.id,
					ward: wi.ward
						? {
								id: wi.ward.id,
								wardName: wi.ward.ward_name,
								hospitalUuid: wi.ward.hospital_uuid,
								hospitalName: wi.ward.hospital_name,
								buildingUuid: wi.ward.building_uuid,
								buildingName: wi.ward.building_name,
								floorUuid: wi.ward.floor_uuid,
								floorName: wi.ward.floor_name,
								departmentUuid: wi.ward.department_uuid,
								departmentName: wi.ward.department_name,
								stationUuid: wi.ward.station_uuid,
								stationName: wi.ward.station_name,
								note: wi.ward.note
						  }
						: null
				})) || null;
			viewData.admitType = data.admit_type ? EnumV2ViewModel.mapFromHttpModel(data.admit_type) : null;
			viewData.patientStatus = data.patient_status;
			viewData.severityStatus = data.severity_status ? EnumV2ViewModel.mapFromHttpModel(data.severity_status) : null;
			viewData.admitStatus = data.admit_status ? EnumV2ViewModel.mapFromHttpModel(data.admit_status) : null;
			viewData.startDate = data.start_date;
			const startDateTime = formatLocalDate(concatDateTime(data.start_date, data?.start_time), TIME_PAYLOAD_FORMAT);
			viewData.startTime = startDateTime;
			viewData.isActive = data.is_active;
			viewData.admitNote = data.admit_note;
			viewData.bookedBeds = data.booked_beds;
			viewData.admitDiagnosis =
				data.admit_diagnosis?.map(ad => {
					const admitDiagnosis: IDiagnosis = {
						admissionRequestId: ad.admission_request_id,
						masMedicalCodeParentId: ad.mas_medical_code_parent_id,
						masMedicalCodeParentCodeName: ad.mas_medical_code_parent_code_name,
						masMedicalCodeParentCodeId: ad.mas_medical_code_parent_code_id,
						masMedicalCodeChildRegionalName: ad.mas_medical_code_child_regional_name,
						masMedicalCodeChildEnglishName: ad.mas_medical_code_child_english_name,
						masMedicalCodeChildId: ad.mas_medical_code_child_id,
						masMedicalCodeChildCodeId: ad.mas_medical_code_child_code_id
					};

					return admitDiagnosis;
				}) || [];
			viewData.pre_order = data.pre_order ? PreOrderViewModel.mapFromHttpModel(data.pre_order) : null;

			return { ...viewData, ...concurrencyRequestData };
		});
	}
}
