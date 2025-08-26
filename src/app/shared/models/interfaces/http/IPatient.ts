import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAddress } from "@shared/models/interfaces/http/IAddress";
import { IAppUserMinified } from "@shared/models/interfaces/http/IAppUser";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IRelativeContactPerson } from "@shared/models/interfaces/http/IContactPerson";
import { IChangedData } from "@shared/models/interfaces/http/ILog";
import { IBillingCode, IPatientPaymentMethod } from "@shared/models/interfaces/http/IPaymentTypes";
import { IPersonDetail } from "@shared/models/interfaces/http/IPersonDetail";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IStaff } from "@shared/models/interfaces/http/IStaff";
import { MergePatientPayload } from "@shared/models/payload/patient.payload";
import { ICorpPatientBillingCode } from "./ICorpPatientBillingCode";

export interface IPatient extends IConcurrencyRequest {
	idUlid: string;
	id: string;
	patientPersonDetail: IPersonDetail;
	addresses: IAddress[];
	patientDocuments: Array<IPatientDocument>;
	patientPaymentMethods: Array<IPatientPaymentMethod>;
	patientRelations: IRelativeContactPerson[];
	organizationIdUlid: string;
	masPatientBillingCode: ICorpPatientBillingCode;
	masPatientBillingCodeId: number | null;
	orgPatientBillingCodeIdUlid: string;
	orgPatientBillingCode: IBillingCode;
	note: string;
	registeredOn: string;
	registrationMethod: null;
	patientStatus: IMasterData;
	patientVn: string;
	patientStatusNote: string;
	patientStatusRecordedBy: IStaff;
	employeeId: string;
	occupation: string;
	branchEmployee: string;
	employeePosition: string;
	isConcealPatient: boolean;
	isMergedPatient: boolean;
	hasMergedPatient: boolean;
	mergePatientRefs: ISubPatient[];
	fullName?: string;
	fullNameNoId?: string;
	hasAllergy: boolean | null;
	hasChronicDisease: boolean | null;
	isPregnant: boolean | null;
	profileLevelPatientData: IProfileLevelPatientData;
  patientVisitIdUlid: string | null;
	patientVisit: {
		admissionNo: number | null;
		admitRequestId: number | null;
		id: string | null;
		idUlid: string | null;
	} | null;
	updatedBy: IRecordedBy;
	updatedAt: string;
  patientRegistrationStatus: string | null;
	msoIdUlid: string; // hospital id
  deceasedOn: string | null;
	tempHn: string | null;
}

export interface IIdIntTitle {
	idInt: number;
	title: string;
}

export interface IProfileLevelPatientData {
	allergies: IIdIntTitle[];
	allergyCount: number;
	chronicDiseaseCount: number;
	chronicDiseases: IIdIntTitle[];
	isPregnant: boolean | null;
}

export interface IPatientContactDetails {
	email: string;
	contactNumbers: IPatientContactNumbers[];
}

export interface IPatientContactNumbers {
	idInt: number;
	personDetailIdUlid: string;
	personContactGroupIdUlid: any;
	countryCode: string;
	phoneNumber: string;
	phoneType: IMasterData;
	contactType: IMasterData;
	phoneExtension: any;
	isActive: boolean;
	isPriorityContact: boolean;
	recordVersion: number;
	updatedBy: any;
	updatedAt: string;
}

export interface IPatientDocument {
	idUlid: string;
	title: string;
	note: string;
	patientDocumentDetailType: IMasterData;
	attachments: Array<IAttachment>;
	recordVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;
}

export interface IPatientCounts {
	patientsCount: number;
	checkedInAppointmentsCount: number;
	completedAppointmentsCount: number;
	appointmentsCount: number;

	[key: string]: number;
}

export interface IPatientOverview {
	idUlid: string;
	id: string;
	profilePicDocIdUlid: string;
	profilePicPath: string;
	firstName: string;
	middleName: string;
	lastName: string;
	dob: string;
	citizenId: string;
	passport: string;
}

export interface IMergePatientPayload {
	mainPatient: MergePatientPayload;
	subPatients: MergePatientPayload[];
}

export interface IMergePatientDetails {
	mainPatient: IPatient;
	subPatients: ISubPatient[];
}

export interface ISubPatient {
	idUlid: string;
	subPatientIdUlid: string;
	subPatient: IPatient;
	mainPatientIdUlid: string;
	mergeStatus: IMasterData;
	recordedBy: IAppUserMinified;
	recordedAt: string;
	logs: IChangedData[];
}

export interface ISubPatientLog {
	idInt: number;
	subPatientIdUlid: string;
	mainPatientIdUlid: string;
	fieldName: string;
	oldValue: any;
	newValue: any;
}

export interface IPatientSyncStatus {
	status: IStatus;
	data: { [key: string]: string };
}

export interface IStatus {
	code: number;
	header: string;
	description: string;
}

export interface IPatientPregnancyDetail {
	symptoms: IMasterData[];
	gestationalAge: string;
	youngestChildAge: string;
}
