import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAppointment, IOrgPatientBillingCode } from "@shared/models/interfaces/http/IAppointment";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IPatientPaymentMethod } from "@shared/models/interfaces/http/IPaymentTypes";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";

import { IMedicalServiceOrganization } from "./IMedicalServiceOrganization";
import { IPatientBilling } from "./IPatientBilling";

export interface IVisit {
	idUlid: string;
	id: number;
	title: any;
	startDatetime: string;
	endDatetime: any;
	arrivedBy: IMasterData;
	visitOrigin: IMasterData;
	visitType: IMasterData;
	severity: IMasterData;
	visitStatus: IMasterData;
	completeReason: IMasterData;
	doctorVisitStatus: IMasterData;
	nurseVisitStatus: IMasterData;
	patientIdUlid: string;
	patient: IPersonMinified;
	institutionIdUlid: string;
	institution: IMedicalServiceOrganization;
	deptIdUlid: string;
	department: IMedicalServiceOrganization;
	note: string;
	nurseStation: INurseStation;
	doctor: IPersonMinified;
	patientAppointment: IAppointment;
	paymentMethods: IPatientPaymentMethod[];
	visitDocuments: any[];
	orgPatientBillingCodeIdUlid: string;
	orgPatientBillingCode: IOrgPatientBillingCode;
	isConcealVisit: any;
	recordedAt: string;
	recordedByIdUlid: any;
	recordedBy: any;
	recordVersion: number;
	updatedBy: any;
	updatedAt: string;
	admissionNo: number | null;
	admissionId: number | null;
	admitRequestId: number | null;
	opdPatientVisitUuid: string | null;
	telemedShippingType: IMasterData;
	telemedShippingOutlet: number;
	telemedShippingPrimaryAddress: string;
	telemedShippingAddress: string;
	telemedMeetingUrl: string;
	queueId: number | null;
	patientBilling: IPatientBilling;
	nurseCheckInDatetime: string;
	nurseStationQueue?: any[] | null;
}

export interface IVisitMinified {
	idUlid: string;
	visitNumber: string;
	startDatetime: string;
	endDatetime: any;
	doctor: IPersonMinified;
	recordedAt: string;
	recordVersion: number;
	updatedBy: any;
	updatedAt: string;
}
