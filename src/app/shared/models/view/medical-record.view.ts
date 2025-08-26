import { MedicalRecordDocStatusEnum, MedicalRecordStatusEnum } from "@shared/enums/medical-record-doc-status.enum";
import {
	convertToLocal,
	getCurrentLocalDateTime,
	getDifferenceBetweenTwoDates,
	getStartOfFromCurrent,
  convertDateFormat
} from "@shared/functions/date.functions";
import { getMedicalRecordStatusColorV2 } from "@shared/functions/medical-record-utility.function";
import { IMedicalRecord, Iwards } from "@shared/models/interfaces/http/IMedicalRecord";
import { Person } from "@shared/models/view/person.view";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { IRecordedBy } from "../interfaces/http/IRecordedBy";

export class MedicalRecordViewModel {
	id: number;
	is_active: number;
	idUlid: string;
	hnNo: string;
	requestId: string;
	visitAdmissionNo: string;
	nurseStation: string;
	nurseStationId: string;
	institution: string | null;
	institutionId: string | null;
	status: string;
	statusColor: StatusEnum;
	approvedDate?: string |null;
	activeDuration?:string | null ;
	completeDuration?:string | null;
	startDate: string | null;
	endDate: string | null;
	days: number;
	location: string;
	department: string | null;
	departmentId: string | null;
	isReturnOverdue: boolean;
	docReqFrom: string;
	docReqFromId: number;
	gender: string;
	phoneNumber: string;
	bloodGroup: string;
	rhFactor: string;
	patientDetail: Person;
	durationOfBorrow: number;
	requestedAgo: string | null;
	requestedBy: Person;
	recordedAt: string;
	causeDetailNote: string;
	note: string;
  statusUpdatedBy: IRecordedBy | null;
  statusUpdatedAt: string | null;
  wardId:string;
  wardName: string
  wards : Iwards;
	static mapFromHttpModel(httpData: IMedicalRecord): MedicalRecordViewModel {
		let viewData = new MedicalRecordViewModel();
		if (httpData.patient) {
			viewData.patientDetail = Person.mapFromMinifiedPatientDetails(httpData.patient);
			// viewData = { ...viewData.patientDetail, ...viewData };
			viewData.hnNo = httpData.patient.id;
			viewData.gender = httpData.patient?.gender?.label;
			viewData.phoneNumber = httpData.patient?.phoneNumber;
			viewData.bloodGroup = httpData.patient?.bloodGroup?.label;
			viewData.rhFactor = httpData.patient?.rhFactor?.label;
		}
		// viewData.requestId = httpData.id;
		viewData.idUlid = httpData.idUlid;
		if (httpData.msoFacilityResource) {
			viewData.nurseStation = httpData.msoFacilityResource.title;
			viewData.nurseStationId = httpData.msoFacilityResource.idUlid;
			if (httpData.msoFacilityResource.floor) {
				viewData.location = httpData.msoFacilityResource.floor.building?.title as string;
			}
		}
		// viewData.isReturnOverdue = httpData.isReturnOverdue;
		viewData.status = httpData.medicalRecordDocReqStatus?.label;
		viewData.docReqFrom = httpData.medicalRecordDocReqFrom?.label;
		viewData.docReqFromId = httpData.medicalRecordDocReqFrom?.idInt;
		viewData.causeDetailNote = httpData?.causeDetail;
		viewData.note = httpData?.note;
		if (viewData.isReturnOverdue) {
			viewData.status = MedicalRecordDocStatusEnum.RETURN_OVER_DUE;
		}
		viewData.statusColor = getMedicalRecordStatusColorV2(viewData.status as MedicalRecordStatusEnum);
		viewData.approvedDate = httpData.approvedDate
		? (convertToLocal(httpData.approvedDate) as string)
		: null;
    
    viewData.statusUpdatedAt = httpData.statusUpdatedAt ? (convertToLocal(httpData.statusUpdatedAt) as string) : null;
    viewData.statusUpdatedBy = httpData?.statusUpdatedBy ?? null;

		viewData.startDate = httpData.requestedDatetime ? (convertToLocal(httpData.requestedDatetime) as string) : null;
		viewData.endDate = httpData.returnedDatetime
			? (convertToLocal(httpData.returnedDatetime) as string)
			: getCurrentLocalDateTime();
		viewData.durationOfBorrow =
			viewData.startDate && viewData.endDate
				? getDifferenceBetweenTwoDates(viewData.startDate, viewData.endDate, "d") + 1
				: 0;
viewData.completeDuration = (viewData.approvedDate !== null)  ? getDifferenceBetweenTwoDates( convertDateFormat(viewData.endDate),  convertDateFormat(viewData.approvedDate), 
      "day"
    ).toString() 
  : null;

viewData.activeDuration = (viewData.approvedDate !== null) 
  ? getDifferenceBetweenTwoDates(
      convertDateFormat(getCurrentLocalDateTime()), 
      convertDateFormat(viewData.approvedDate), 
      "day"
    ).toString() 
  : null;
		viewData.days = 1;
		if (viewData.startDate && viewData.endDate) {
			viewData.days = getDifferenceBetweenTwoDates(viewData.startDate, viewData.endDate, "day");
		}
		if (httpData.mso) {
			viewData.institution = httpData.mso.title;
			viewData.institutionId = httpData.mso.idUlid;
		}
		if (httpData.msoDept) {
			viewData.department = httpData.msoDept.title;
			viewData.departmentId = httpData.msoDept.idUlid;
		}
		if (httpData?.requestedBy?.personDetail) {
			viewData.requestedBy = Person.mapFromMinifiedPatientDetails(httpData.requestedBy.personDetail);
		}
		viewData.recordedAt = httpData?.statusUpdatedAt;
		viewData.requestedAgo = viewData.recordedAt ? getStartOfFromCurrent(viewData.recordedAt) : null;
    viewData.wardId = httpData?.masWardId;
    viewData.wards =httpData?.masWard
    viewData.wardName = httpData?.masWard?.wardName 
		return viewData;
	}
}

export class MedicalRecordMgmtRequestViewModel {
	id: string;
	patientId: string;
	nurseId: string;
	note: string;
	institutionId: string;
	departmentId: string;
	stationId: string;
  wardId: string;
}
