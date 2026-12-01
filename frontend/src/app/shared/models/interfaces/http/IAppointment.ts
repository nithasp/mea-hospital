import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IChronicDisease } from "@shared/models/interfaces/http/IChronicDisease";
import { IMedicalServiceOrganization } from "@shared/models/interfaces/http/IMedicalServiceOrganization";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IPatientPregnancyDetail, IProfileLevelPatientData } from "@shared/models/interfaces/http/IPatient";
import { IPatientPaymentMethod } from "@shared/models/interfaces/http/IPaymentTypes";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export interface IAppointment {
	idUlid: string;
	id: string;
	visitNumber: string;
	visitIdUlid: string;
	appointmentOrigin: IMasterData;
	appointmentType: IMasterData;
	parentAppointmentId: number;
	arrivedBy: IMasterData;
	patientIdUlid: string;
	patient: IPersonMinified;
	msoIdUlid: string;
	medicalServiceOrganization: IMedicalServiceOrganization;
	deptIdUlid: string;
	department: IMedicalServiceOrganization;
	nurseStation: INurseStation;
	note: string;
	doctor: IPersonMinified | null;
	scheduledStartDatetime: string;
	scheduledEndDatetime: string;
	actualStartDatetime: string;
	actualEndDatetime: string;
	severity: IMasterData;
	appointmentStatus: IMasterData;
	paymentMethods: IPatientPaymentMethod[];
	isVisitGenerated: boolean;
	recordVersion: number;
	updatedBy: string;
	updatedAt: string;
	firstVisit: boolean;
	appointmentDocuments?: any[];
	isTriage?: boolean;
	orgPatientBillingCodeIdUlid?: string;
	orgPatientBillingCode?: IOrgPatientBillingCode;
	isConcealAppointment?: boolean;
	bookedDatetime?: string;
	bookedByIdUlid?: string;
	bookedBy?: string;
	patientRegistrationStatus?: IMasterData;
	telemedShippingType: IMasterData;
	telemedShippingOutlet: number;
	telemedShippingPrimaryAddress: string;
	telemedShippingAddress: string;
	telemedMeetingUrl: string;
	tempHn: string | null;
}

export interface IAppointmentVisit extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	title: any;
	startDatetime: string;
	endDatetime: any;
	visitStatus: IMasterData;
	updatedBy: IRecordedBy;
}

export interface IOrgPatientBillingCode {
	idUlid: string;
	title: string;
	percentAdd: number;
	isActive: boolean;
	recordVersion: number;
	updatedAt: string;
	updatedBy: string;
}

export interface IAppointmentJourney {
	name: string;
	time: string;
	isActive: boolean;
}

export interface IOpdAppointment extends IAppointment {
	isCheckedInAtNS: boolean;
	isCheckedInAtDr: boolean;
	forwardedDoctor: IPersonMinified | null;
	labTotalOrderCount: number | null;
	labProcessedOrderCount: number | null;
	radioTotalOrderCount: number | null;
	radioProcessedOrderCount: number | null;
	medicalPackagesList: string[];
	pregnancyDetails: IPatientPregnancyDetail | null;
	chronicDiseases: IChronicDisease[];
	patientJourney: IAppointmentJourney[];
	outstandingPayment: number;
	otherDepartment: string;
	appointmentDatetime: string;
	appointmentId: string;
	parentAppointmentId: number;
	isNewCase: boolean;
	queueId: number;
	idUlid: string;
	visitNumber: string;
	visitIdUlid: string;
	visitOrigin: IMasterData;
	visitType: IMasterData;
	patientIdUlid: string;
	patient: IPersonMinified;
	msoIdUlid: string;
	medicalServiceOrganization: IMedicalServiceOrganization;
	deptIdUlid: string;
	department: IMedicalServiceOrganization;
	note: string;
	startDatetime: string;
	endDatetime: string;
	nurseStation: INurseStation;
	severity: IMasterData;
	doctorVisitStatus: IMasterData;
	nurseVisitStatus: IMasterData;
	visitStatus: IMasterData;
	patientJourneyLocation: IMasterData;
	paymentMethods: IPatientPaymentMethod[];
	visitDocuments: any[];
	esiScore: number;
	isBillPaid: boolean;
	hasMedicalPackage: boolean;
	profileLevelPatientData: IProfileLevelPatientData;
	orgPatientBillingCodeIdUlid: string;
	orgPatientBillingCode: IOrgPatientBillingCode;
	recordVersion: number;
	updatedBy: string;
	updatedAt: string;
	ipdPatientVisitUuid?: string;
	ipdPatientVisit: IVisit;
  arrivedBy: IMasterData;
	opdPatientVisitUuid: string | null;
  patientBilling : IPatientBilling;
  labCount: number;
  radiologyCount: number;
  labCompletedCount: number;
  radiologyCompletedCount: number;
  consultId:number;
  admitRequestId:number;
	nurseCheckInDatetime: string;
  opdPatientVisit:OPDPatientVisit;
}

export interface IOpdPatientCounts {
	todayAllVisitsCount: number;
	checkedInVisitsCount: number;
	inProgressVisitsCount: number;
	completedVisitsCount: number;

	[key: string]: number;
}

export interface IOpdOrderCount {
	visit_uuid: string;
	lab: catalogCount;
	radiology: catalogCount;
}

export interface catalogCount {
	total: number;
	in_progress: number;
	reported: number;
}

export interface IPatientNewVisitStatus {
	patientIdUlid: string;
	isNew: boolean;
}

export interface IVisitStatus {
	idUlid: string;
	id: string;
	title: string;
	startDatetime: string;
	visitStatus: IMasterData;
	nurseVisitStatus: IMasterData;
	doctorVisitStatus: IMasterData;
	doctor: IPersonMinified | null;
	endDatetime: string;
	recordVersion: number;
	updatedBy: string;
	updatedAt: string;
	nurseCheckInDatetime: string;
}

export interface IPatientJourney {
	patientIdUlid: string;
	patientVisitIdUlid: string;
	patientLocation: IMasterData;
	msoDeptIdUlid: string;
	recordedAt: string;
	recordedBy: string;
}

import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IEnumV2 } from "../base/IEnumV2";

import { IPatientBilling } from "./IPatientBilling";
import { IVisit } from "./IVisit";

export interface IPatientJourneyV2 extends IConcurrencyRequestV2 {
	created_at: string;
	updated_at: string;
	deleted_at: string;
	created_by: string;
	updated_by: string;
	deleted_by: string;
	created_by_name: string;
	updated_by_name: string;
	deleted_by_name: string;
	id: number;
	name: string;
	sequence: number;
	enum_type: string;
	is_active: number;
}

export interface IAppointmentHistory {
	created_at: string;
	updated_at: string;
	deleted_at: string;
	created_by: string;
	updated_by: string;
	deleted_by: string;
	created_by_name: string;
	updated_by_name: string;
	deleted_by_name: string;
	id: number;
	appointment_id: number;
	previous_schedule_date: string;
	previous_start_time: string;
	previous_end_time: string;
	current_schedule_date: string;
	current_start_time: string;
	current_end_time: string;
	reason: string;
	rescheduled_at: string;
	rescheduled_by: string;
	rescheduled_by_name: string;
	appointment_status: IEnumV2;
}
export interface Severity {
	idInt: number;
	type: "Severity";
	label: string;
	thaiLabel: string;
}

export interface ArrivedBy {
	idInt: number;
	type: "ArrivedBy";
	label: string;
	thaiLabel: string;
}

export interface OPDPatientVisit {
	idUlid: string;
	visitNumber: number;
	visitType: string | null;
	title: string | null;
	admissionNo: string | null;
	admitRequestId: string | null;
	queueId: string | null;
	queueVisit: string | null;
	severity: Severity;
	arrivedBy: ArrivedBy;
}




