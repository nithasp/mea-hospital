import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { OutstandingStatusEnum } from "@shared/enums/outstanding-status.enum";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { VisitStatusEnum } from "@shared/enums/visit-status.enum";
import { getVisitStatusColor } from "@shared/functions/appointment-utility.function";
import { formatLocalDateTime, parseDateTime } from "@shared/functions/date.functions";
import { translateFullName } from "@shared/functions/translation.functions";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import { IAppointment } from "@shared/models/interfaces/http/IAppointment";
import { IVisit, IVisitMinified } from "@shared/models/interfaces/http/IVisit";
import {
	PatientContactDetailViewModel,
	PatientMedBenefitViewModel,
	ProfileLevelPatientDataViewModel
} from "@shared/models/view/patient.view";
import { Person } from "@shared/models/view/person.view";
import { IChipSet } from "@ui/chips/chips.interfaces";

export class VisitViewModel extends Person {
	visitIdUlid: string;
	visitId: number;
	arrivedById: number | null;
	arrivedByValue: string;
	visitOriginId: number;
	alertNoteCount: number;
	visitOriginValue: string;
	visitTypeId: number;
	visitTypeValue: string;
	nurseStationId: string;
	nurseStationValue: string;
	nurseStationQueueSlot: number;
	nurseStationPhoneNum: string;
	stationTypeValue: string;
	stationTypeId: number;
	patientIdUlid: string;
	msoIdUlid: string;
	msoTypeId: number;
	msoTypeValue: string;
	deptIdUlid: string;
	deptName: string;
	institutionId: string;
	institutionName: string;
	organizationIdUlid: string;
	note: string;
	date: string;
	startTime: string;
	endTime: string;
	actualStartTime: string;
	actualEndTime: string;
	severityId: number;
	severityValue: string;
	severityColor: string;
	visitStatusId: number;
	visitStatusValue: string;
	visitStatusColor: string;
	completeReasonId: number;
	completeReasonValue: string;
	paymentMethods: Array<PatientMedBenefitViewModel>;
	plansList?: Array<string>;
	isVisitGenerated: boolean;
	visitNote: string;
	patientId: string;
	patientData: Person;
	patientFullName: string;
	doctor: Person;
	doctorName: string;
	doctorNameEng: string;
	recordVersion: number;
	dob: string;
	isBirthdayUnknown: boolean;
	startDateTime: string;
	endDateTime: string;
	passportId: string;
	gender: string;
	genderId: number;
	paymentType: Array<string>;
	paymentTypeChips: IChipSet[];
	paymentPlanChips: IChipSet[];
	visitDocuments?: any[];
	isTriage?: boolean;
	orgPatientBillingCodeIdUlid?: string;
	isConcealVisit?: boolean;
	bookedDatetime?: string;
	bookedByIdUlid?: string;
	bookedBy?: string;
	updatedAt: string;
	hasAllergy: boolean | null;
	hasChronicDisease: boolean | null;
	isPregnant: boolean | null;
	patientHealthStatus: { hasAllergyAsked: boolean; hasChronicDiseaseAsked: boolean; isPregnantAsked: boolean };
	profileLevelPatientData: ProfileLevelPatientDataViewModel;
	contactDetails: PatientContactDetailViewModel;
	primaryContactWithCountryCode: string;
	orgPatientBillingCodeId?: string;
	orgPatientBillingCodeTitle: string;
	orgPatientBillingCodePercentAdd?: number;
	orgPatientBillingCodeIsActive?: boolean;
	orgPatientBillingCodeRecordVersion?: number;
	orgPatientBillingCodeUpdatedAt?: string;
	orgPatientBillingCodeUpdatedBy?: string;
	patientAppointment: IAppointment;
	admissionNo: number | null;
	admissionId: number | null;
	admitRequestId: number | null;
	queueId: number | null;
	opdPatientVisitUuid: string | null;
	outStandingAmount: number;
	telemedShippingType: number | null;
	telemedShippingTypeValue: string | null;
	telemedShippingOutlet: number | null;
	telemedShippingPrimaryAddress: string | null;
	telemedShippingAddress: string | null;
	telemedMeetingUrl: string | null;
	isBillPaid: boolean;
	formattedDateTime: string;
	nurseVisitStatusLabel: string;
	billingStatus: string | null;
	nurseCheckInDate: string;
	nurseCheckInTime: string;
	nurseStationQueue?: any[] | null;
  doctorVisitStatusLabel: string;

	static mapForViewModel(httpData: IVisit) {
		let viewModel = new VisitViewModel();
		viewModel.visitIdUlid = httpData.idUlid;
		viewModel.visitId = httpData.id;
		viewModel.patientAppointment = httpData.patientAppointment;
		viewModel.arrivedById = httpData?.arrivedBy?.idInt;
		viewModel.arrivedByValue = httpData?.arrivedBy?.label;
		viewModel.visitStatusColor = getVisitStatusColor(httpData?.visitStatus?.label);
		if (httpData.visitOrigin) {
			viewModel.visitOriginId = httpData.visitOrigin.idInt;
			viewModel.visitOriginValue = httpData.visitOrigin.label;
		}
		if (httpData.visitType) {
			viewModel.visitTypeId = httpData.visitType.idInt;
			viewModel.visitTypeValue = httpData.visitType.label;
		}

		viewModel.patientIdUlid = httpData.patient?.idUlid;
		viewModel.deptIdUlid = httpData.deptIdUlid;
		if (httpData.department) {
			viewModel.deptName = httpData.department.title;
		}
		viewModel.institutionId = httpData.institutionIdUlid;
		if (httpData.nurseStation) {
			viewModel.nurseStationValue = httpData.nurseStation.title;
			viewModel.nurseStationId = httpData.nurseStation.idUlid;
			viewModel.nurseStationQueueSlot = httpData.nurseStation.queueSlot ?? 1;
			if (httpData.nurseStation.stationType) {
				viewModel.stationTypeValue = httpData.nurseStation.stationType.label;
				viewModel.stationTypeId = httpData.nurseStation.stationType.idInt;
			}
			viewModel.nurseStationPhoneNum =
				httpData.nurseStation.phoneNum && httpData.nurseStation.countryCode
					? `${httpData.nurseStation.countryCode} ${httpData.nurseStation.phoneNum}`
					: "";
		}
		if (httpData.institution) {
			viewModel.institutionName = httpData.institution.title;
			viewModel.msoIdUlid = httpData.institution.idUlid;
			viewModel.msoTypeId = httpData.institution.msoType.idInt;
			viewModel.msoTypeValue = httpData.institution.msoType.label;
			viewModel.organizationIdUlid = httpData.institution.organizationIdUlid;
		}

		viewModel.date = httpData.startDatetime;
		viewModel.nurseCheckInDate = httpData?.nurseCheckInDatetime;
		viewModel.nurseCheckInTime = formatLocalDateTime(httpData?.nurseCheckInDatetime, "HH:mm");
		viewModel.startDateTime = formatLocalDateTime(httpData.startDatetime, "DD-MM-yyyy HH:mm");
		viewModel.endDateTime = httpData.endDatetime;
		viewModel.startTime = formatLocalDateTime(httpData.startDatetime, "HH:mm");
		viewModel.endTime = formatLocalDateTime(httpData.endDatetime, "HH:mm");
		viewModel.formattedDateTime = parseDateTime(httpData.startDatetime);
		viewModel.nurseVisitStatusLabel = httpData?.nurseVisitStatus?.label;
        viewModel.doctorVisitStatusLabel =httpData?.doctorVisitStatus?.label
		if (httpData.severity) {
			viewModel.severityId = httpData.severity.idInt;
			viewModel.severityValue = httpData.severity.label;
			viewModel.severityColor = viewModel.severityValue.toLowerCase();
		}
		if (httpData.visitStatus) {
			viewModel.visitStatusId = httpData.visitStatus.idInt;
			viewModel.visitStatusValue = httpData.visitStatus.label;
		}
		if (httpData.completeReason) {
			viewModel.completeReasonId = httpData.completeReason.idInt;
			viewModel.completeReasonValue = httpData.completeReason.label;
		}
		viewModel.gender = httpData?.patient?.gender?.label;
		viewModel.genderId = httpData?.patient?.gender?.idInt;
		viewModel.patientData = Person.mapFromMinifiedPatientDetails(httpData.patient);
		viewModel.contactDetails = PatientContactDetailViewModel.mapFromHttpModel(httpData.patient?.contactDetails);
		viewModel.patientFullName = translateFullName(viewModel.patientData);
		if (httpData.doctor) {
			viewModel.doctor = Person.mapFromMinifiedPatientDetails(httpData.doctor);
			viewModel.doctorName = translateFullName(viewModel.doctor);
			viewModel.doctorNameEng = translateFullName(viewModel.doctor, TranslationLanguageEnum.ENGLISH);
		}
		viewModel.patientId = httpData.patient.id;
		viewModel.paymentType = [];
		viewModel.paymentMethods = (httpData.paymentMethods || [])
			.map(item => PatientMedBenefitViewModel.mapFromHttpModel(item))
			.sort((a, b) => (a?.paymentPriority ?? 0) - (b?.paymentPriority ?? 0));
		viewModel.paymentTypeChips =
			viewModel.paymentMethods &&
			viewModel.paymentMethods
				.filter(method => method.isSelectedForVisit || method.paymentTypeValue === PaymentTypeEnum.SELF_PAY)
				.reduce((acc, type) => {
					const insuranceInfo =
						type.paymentTypeValue === PaymentTypeEnum.INSURANCE ? type.patientMedBenefitInsurance : null;
					const companyContractInfo =
						type.paymentTypeValue === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT
							? type.patientMedBenefitCompanyContract
							: null;
					const selfPay = type.paymentTypeValue === PaymentTypeEnum.SELF_PAY;

					const id = selfPay
						? (type.idUlid as string)
						: insuranceInfo?.planId ?? companyContractInfo?.companyPlanId ?? "";
					const value = selfPay
						? type.paymentMethodShortCode
						: insuranceInfo?.planShortCode ?? companyContractInfo?.planShortCode ?? "";

					const isExisting = acc.some(obj => obj.value === value);
					return isExisting ? acc : [...acc, { id, value }];
				}, [] as IChipSet[]);

		viewModel.paymentPlanChips =
			viewModel.paymentMethods &&
			viewModel.paymentMethods.reduce((acc, type) => {
				const insuranceInfo =
					type.paymentTypeValue === PaymentTypeEnum.INSURANCE ? type.patientMedBenefitInsurance : null;
				const companyContractInfo =
					type.paymentTypeValue === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT
						? type.patientMedBenefitCompanyContract
						: null;
				const governmentContractInfo =
					type.paymentTypeValue === PaymentTypeEnum.GOVERNMENT_MANAGEMENT ? type.patientMedBenefitGovernment : null;
				const selfPay = type.paymentTypeValue === PaymentTypeEnum.SELF_PAY;

				const id = selfPay
					? (type.idUlid as string)
					: insuranceInfo?.planId ?? companyContractInfo?.companyPlanId ?? governmentContractInfo?.planId ?? "";
				const value = selfPay
					? PaymentTypeEnum.SELF_PAY_SHORT_CODE
					: insuranceInfo?.planName ??
					  companyContractInfo?.companyPlanName ??
					  governmentContractInfo?.planName ??
					  undefined;

				if (!value) {
					return acc;
				}

				const isExisting = acc.some(
					(obj: any) => obj.value === value && type.paymentTypeValue !== PaymentTypeEnum.INSURANCE
				);

				return isExisting ? acc : [...acc, { id, value }];
			}, [] as IChipSet[]);

		viewModel.plansList = [];
		viewModel.paymentMethods.forEach(item => {
			if (item.paymentTypeValue !== "Self Pay") {
				viewModel.plansList?.push(item.planName as string);
			}
		});

		viewModel.visitNote = httpData.note;
		viewModel.recordVersion = httpData.recordVersion;
		const personInfo = Person.mapFromMinifiedPatientDetails(httpData.patient);
		viewModel = { ...personInfo, ...viewModel };
		if (httpData.patient) {
			viewModel.dob = httpData.patient.dob;
			viewModel.isBirthdayUnknown = httpData.patient?.isBirthdayUnknown ?? false;
			viewModel.passportId = httpData.patient.passport;
			viewModel.citizenId = httpData.patient.citizenId;
			viewModel.nonThaiId = httpData.patient.nonThaiId;
			viewModel.isConcealPatient = httpData.patient.isConcealPatient;
		}
		viewModel.visitDocuments = httpData?.visitDocuments;
		viewModel.orgPatientBillingCodeIdUlid = httpData?.orgPatientBillingCodeIdUlid;
		if (httpData?.orgPatientBillingCode) {
			viewModel.orgPatientBillingCodeId = httpData?.orgPatientBillingCode.idUlid;
			viewModel.orgPatientBillingCodeTitle = httpData?.orgPatientBillingCode.title;
			viewModel.orgPatientBillingCodePercentAdd = httpData?.orgPatientBillingCode.percentAdd;
			viewModel.orgPatientBillingCodeIsActive = httpData?.orgPatientBillingCode.isActive;
			viewModel.orgPatientBillingCodeRecordVersion = httpData?.orgPatientBillingCode.recordVersion;
			viewModel.orgPatientBillingCodeUpdatedAt = httpData?.orgPatientBillingCode.updatedAt;
			viewModel.orgPatientBillingCodeUpdatedBy = httpData?.orgPatientBillingCode.updatedBy;
		}
		viewModel.profileLevelPatientData =
			httpData.patient?.profileLevelPatientData &&
			ProfileLevelPatientDataViewModel.mapFromHttpModel(httpData.patient?.profileLevelPatientData);
		viewModel.hasAllergy = httpData.patient?.hasAllergy;
		viewModel.hasChronicDisease = httpData?.patient.hasChronicDisease;
		viewModel.isPregnant = httpData.patient?.isPregnant;
		viewModel.patientHealthStatus = {
			hasAllergyAsked: isNullOrUndefined(viewModel.hasAllergy),
			hasChronicDiseaseAsked: isNullOrUndefined(viewModel.hasChronicDisease),
			isPregnantAsked: isNullOrUndefined(viewModel.isPregnant)
		};

		if (httpData.patient?.contactDetails?.contactNumbers?.length) {
			const priorityContact = httpData.patient?.contactDetails?.contactNumbers.find(item => item.isPriorityContact);
			if (priorityContact) {
				viewModel.primaryContactWithCountryCode = `${priorityContact.countryCode} ${priorityContact.phoneNumber}`;
			}
		}
		viewModel.isConcealVisit = httpData?.isConcealVisit;
		viewModel.updatedAt = httpData.updatedAt;
		viewModel.admissionNo = httpData.admissionNo;
		viewModel.admissionId = httpData.admissionId;
		viewModel.admitRequestId = httpData.admitRequestId;
		viewModel.opdPatientVisitUuid = httpData.opdPatientVisitUuid;

		if (httpData.telemedShippingType) {
			viewModel.telemedShippingType = httpData.telemedShippingType.idInt;
			viewModel.telemedShippingTypeValue = httpData.telemedShippingType.label;
		}
		viewModel.telemedShippingOutlet = httpData.telemedShippingOutlet;
		viewModel.telemedShippingPrimaryAddress = httpData.telemedShippingPrimaryAddress;
		viewModel.telemedShippingAddress = httpData.telemedShippingAddress;
		viewModel.telemedMeetingUrl = httpData.telemedMeetingUrl;
		viewModel.queueId = httpData.queueId;
		if (httpData?.patientBilling?.outstanding_status?.name != OutstandingStatusEnum.NO_OUTSTANDING) {
			viewModel.outStandingAmount = httpData?.patientBilling?.outstanding_amount ?? 0;
		} else {
			viewModel.outStandingAmount = 0;
		}
		viewModel.isBillPaid =
			httpData?.patientBilling?.status?.name === BillingStatusEnum.BILL_PAID &&
			viewModel.visitStatusValue === VisitStatusEnum.COMPLETED;
		viewModel.billingStatus = httpData?.patientBilling?.status?.name;
		if (httpData?.nurseStationQueue) {
			viewModel.nurseStationQueue = httpData?.nurseStationQueue;
		}

		return viewModel;
	}

	static mapForMinifiedView(httpData: IVisitMinified): VisitViewModel {
		const viewData = new VisitViewModel();
		viewData.visitIdUlid = httpData.idUlid;
		viewData.visitId = parseInt(httpData.visitNumber);
		viewData.startDateTime = httpData.startDatetime;
		viewData.endDateTime = httpData.endDatetime;
		viewData.doctor = httpData.doctor ? Person.mapFromMinifiedPatientDetails(httpData.doctor) : ({} as Person);
		viewData.updatedAt = httpData?.updatedAt;
		return viewData;
	}
}
