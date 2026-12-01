import { AppointmentTypeEnum } from "@shared/enums/appointment-type.enum";
import { concatDateTime, concatLocalDateTime, getUTCDateTime } from "@shared/functions/date.functions";
import { getCurrentInstitution } from "@shared/functions/utility.functions";
import { PatientDocumentFormModel, PatientMedBenefitFormModel } from "@shared/models/forms/patient.form";
import { CreateVisitFormModel } from "@shared/models/forms/visit.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { PatientDocumentPayload } from "@shared/models/payload/patient.payload";
import { PaymentTypePayload } from "@shared/models/payload/payment-type.payload";

export class AppointmentPayload {
	appointmentIdUlid: string | null;
	appointmentId: string | null;
	isCheckedIn: boolean;
	appointmentType: number;
	msoIdUlid: string;
	deptIdUlid: string;
	examineDoctorIdUlid: string;
	treatingNurseStationIdUlid: string;
	startDatetime: string;
	scheduledStartDatetime: string;
	scheduledEndDatetime: string;
	severity: number;
	visitType: number;
	note: string;
	isTriage: boolean;
	isConceal: boolean;
	arrivedBy: number | null;
	orgPatientBillingCodeIdUlid: string | null;
	masPatientBillingCodeId: number | any;
	patientIdUlid?: string;
	paymentData: PaymentTypePayload[];
	appointmentDocuments: IDeletableEntity<PatientDocumentPayload, string>;

  telemedShippingType: number | null;
  telemedShippingOutlet: number | null;
  telemedShippingPrimaryAddress: string | null;
  telemedShippingAddress: string | null;

	static mapForPayload(
		billingCode: string,
		visitData: CreateVisitFormModel,
		paymentData: PatientMedBenefitFormModel[],
		documentData: IDeletableEntity<PatientDocumentFormModel, string>
	) {
		const payload = new AppointmentPayload();
		payload.appointmentIdUlid = visitData.appointmentIdUlid;
		payload.appointmentId = visitData.appointmentId;
		payload.isCheckedIn = visitData.visitTypeValue === AppointmentTypeEnum.WALK_IN;
		payload.orgPatientBillingCodeIdUlid = null;
		payload.masPatientBillingCodeId = billingCode;
		payload.isTriage = false;
		payload.isConceal = false;
		payload.arrivedBy = visitData.arrivalStatusId;
		payload.appointmentType = visitData.visitType as number;
		payload.msoIdUlid = getCurrentInstitution();
		payload.deptIdUlid = visitData.departmentId as string;
		payload.examineDoctorIdUlid = visitData.doctor as string;
		payload.treatingNurseStationIdUlid = visitData.nursingStation as string;

		payload.scheduledStartDatetime = getUTCDateTime(
			concatLocalDateTime(visitData.date as string, visitData.startTime as string)
		);

		payload.scheduledEndDatetime = getUTCDateTime(
			concatLocalDateTime(visitData.date as string, visitData.endTime as string)
		);
		payload.startDatetime = payload.scheduledStartDatetime;
		payload.visitType = visitData.visitType as number;
		payload.severity = visitData.severityTypeId as number;
		payload.note = visitData.appointmentNote as string;
		payload.paymentData = paymentData.filter(item => item.isSelectedForVisit).map((item, index) => PaymentTypePayload.mapForPayload(item, index, true, false));
		payload.appointmentDocuments = {
			...documentData,
			items: documentData.items?.length
				? documentData.items.map(item => PatientDocumentPayload.mapForPayload(item))
				: []
		};
    payload.telemedShippingType = visitData.telemedShippingType;
    payload.telemedShippingOutlet = visitData.telemedShippingOutlet;
    payload.telemedShippingPrimaryAddress = visitData.telemedShippingAddress ? null : visitData.telemedShippingPrimaryAddress;
    payload.telemedShippingAddress = visitData.telemedShippingAddress ?? null;
		return payload;
	}
}

export class VisitPayload {
	appointmentIdUlid: string | null;
	appointmentId: string | null;
	visitIdUlid: string | null;
	visitType: number;
	msoIdUlid: string;
	deptIdUlid: string;
	examineDoctorIdUlid: string;
	treatingNurseStationIdUlid: string;
	startDatetime: string;
	endDatetime: string | null;
	severity: number;
	note: string;
	isConceal: boolean;
	arrivedBy: number | null;
	orgPatientBillingCodeIdUlid: string | null;
	masPatientBillingCodeId: number | any;
	patientIdUlid?: string;
	paymentData: PaymentTypePayload[];

  telemedShippingType: number | null;
  telemedShippingOutlet: number | null;
  telemedShippingPrimaryAddress: string | null;
  telemedShippingAddress: string | null;

	static mapForPayload(
		billingCode: string,
		visitData: CreateVisitFormModel,
		paymentData: PatientMedBenefitFormModel[],
		documentData: IDeletableEntity<PatientDocumentFormModel, string>,
		isUpdate: boolean = false
	) {
		const payload = new VisitPayload();
		payload.visitIdUlid = visitData.visitIdUlid || null;
		payload.appointmentId = visitData.appointmentId || null;
		payload.orgPatientBillingCodeIdUlid = null;
		payload.masPatientBillingCodeId = billingCode;
		payload.isConceal = false;
		payload.arrivedBy = visitData.arrivalStatusId;
		payload.visitType = visitData.visitType as number;
		payload.msoIdUlid = getCurrentInstitution();
		payload.deptIdUlid = visitData.departmentId as string;
		payload.examineDoctorIdUlid = visitData.doctor as string;
		payload.treatingNurseStationIdUlid = visitData.nursingStation as string;
		payload.startDatetime = getUTCDateTime(
			concatDateTime(visitData.date as string, visitData.startTime as string)
		);
		payload.endDatetime = getUTCDateTime(concatDateTime(visitData.date as string, visitData.endTime as string));
		payload.severity = visitData.severityTypeId as number;
		payload.note = visitData.appointmentNote as string;
		payload.paymentData = paymentData.filter(item => item.isSelectedForVisit).map((item, index) => PaymentTypePayload.mapForPayload(item, index, true, isUpdate));
    payload.telemedShippingType = visitData.telemedShippingType;
    payload.telemedShippingOutlet = visitData.telemedShippingOutlet;
    payload.telemedShippingPrimaryAddress = visitData.telemedShippingAddress ? null : visitData.telemedShippingPrimaryAddress;
    payload.telemedShippingAddress = visitData.telemedShippingAddress ?? null;
		return payload;
	}
}

export class MassVisitAddPayload {
	patientIdUlid: string;
	items: VisitPayload[];

	static mapForPayload(patientIdUlid: string, items: VisitPayload[]) {
		const payload = new MassVisitAddPayload();

		payload.patientIdUlid = patientIdUlid;
		payload.items = items;

		return payload;
	}
}

export class VisitCancelPayload {
	"visitIds": Array<string>;
	"reason": string;
}
