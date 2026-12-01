import { CalendarEvent } from "angular-calendar";

import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { AppointmentStatusEnum } from "@shared/enums/appointment-status.enum";
import { OutstandingStatusEnum } from "@shared/enums/outstanding-status.enum";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { getAppointmentStatusColor, getAppointmentTypeColor } from "@shared/functions/appointment-utility.function";
import { formatDateTime, formatLocalDateTime, formatTime, getDateDiff } from "@shared/functions/date.functions";
import { getSeverityStatusColor, getSeverityStatusIcon } from "@shared/functions/mass-add-utility.function";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import {
	IAppointment,
	IAppointmentHistory,
	IAppointmentJourney,
	IOpdAppointment,
	IPatientJourney,
	OPDPatientVisit
} from "@shared/models/interfaces/http/IAppointment";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";
import { PatientMedBenefitViewModel, ProfileLevelPatientDataViewModel } from "@shared/models/view/patient.view";
import { Person } from "@shared/models/view/person.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { IEnumV2 } from "../interfaces/base/IEnumV2";
import { IMasterData } from "../interfaces/base/IMasterData";

import { OPDVisitQueueViewModel } from "./opd-visit-queue.view";
import { VisitViewModel } from "./visit.view";

export class AppointmentViewModel extends Person {
	appointmentIdUlid: string;
	appointmentId: string;
	parentAppointmentId: number;
	arrivedById: number | null;
	arrivedByValue: string;
	visitNumber: string;
	visitIdUlid: string;
	appointmentOriginId: number;
	alertNoteCount: number;
	appointmentOriginValue: string;
	appointmentTypeId: number;
	appointmentTypeValue: string;
	nurseStationId: string;
	nurseStationValue: string;
	nurseStationQueueSlot: number;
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
	note: string;
	date: string;
	startTime: string;
	endTime: string;
	actualStartTime: string;
	actualEndTime: string;
	severityId: number;
	severityValue: string;
	severityColor: Status;
	severityIcon: string;
	appointmentStatusId: number;
	appointmentStatusValue: string;
	appointmentStatusColor: string;
	paymentMethods: Array<PatientMedBenefitViewModel>;
	plansList?: Array<string>;
	isVisitGenerated: boolean;
	appointmentNote: string;
	patientId: string;
	phoneNumber: string;
	patientData: Person;
	doctor: Person;
	recordVersion: number;
	dob: string;
	age: number | null;
	startDateTimeFormatted: string;
	startDateTimeUTC: string;
	startDateTime: string;
	endDateTime: string;
	passportId: string;
	gender: string;
	nationality: string;
	paymentType: Array<string>;
	paymentTypeChips: IChipSet[];
	paymentPlanChips: IChipSet[];
	// events:AppointmentEventViewModel[]
	appointmentDocuments?: any[];
	isTriage?: boolean;
	orgPatientBillingCodeIdUlid?: string;
	// orgPatientBillingCode?: IOrgPatientBillingCode;
	isConcealAppointment?: boolean;
	bookedDatetime?: string;
	bookedByIdUlid?: string;
	bookedBy?: string;
	updatedAt: string;

	orgPatientBillingCodeId?: string;
	orgPatientBillingCodeTitle?: string;
	orgPatientBillingCodePercentAdd?: number;
	orgPatientBillingCodeIsActive?: boolean;
	orgPatientBillingCodeRecordVersion?: number;
	orgPatientBillingCodeUpdatedAt?: string;
	orgPatientBillingCodeUpdatedBy?: string;
	patientRegistrationStatus?: string;

	telemedShippingType: number | null;
	telemedShippingTypeValue: string | null;
	telemedShippingOutlet: number | null;
	telemedShippingPrimaryAddress: string | null;
	telemedShippingAddress: string | null;
	telemedMeetingUrl: string | null;
	tempHn: string | null;

	static mapForViewModel(httpData: IAppointment) {
		let viewModel = new AppointmentViewModel();
		viewModel.appointmentIdUlid = httpData.idUlid;
		viewModel.appointmentId = httpData.id;
		viewModel.parentAppointmentId = httpData.parentAppointmentId;
		viewModel.phoneNumber = httpData?.patient?.phoneNumber;
		viewModel.arrivedById = httpData?.arrivedBy?.idInt;
		viewModel.arrivedByValue = httpData?.arrivedBy?.label;
		viewModel.visitNumber = httpData.visitNumber;
		viewModel.visitIdUlid = httpData.visitIdUlid;
		viewModel.appointmentStatusColor = getAppointmentStatusColor(httpData?.appointmentStatus?.label);
		if (httpData.appointmentOrigin) {
			viewModel.appointmentOriginId = httpData.appointmentOrigin.idInt;
			viewModel.appointmentOriginValue = httpData.appointmentOrigin.label;
		}
		if (httpData.appointmentType) {
			viewModel.appointmentTypeId = httpData.appointmentType.idInt;
			viewModel.appointmentTypeValue = httpData.appointmentType.label;
		}
		viewModel.patientIdUlid = httpData.patient?.idUlid;
		viewModel.deptIdUlid = httpData.deptIdUlid;
		if (httpData.department) {
			viewModel.deptName = httpData.department.title;
		}
		viewModel.institutionId = httpData.msoIdUlid;
		if (httpData.nurseStation) {
			viewModel.nurseStationValue = httpData.nurseStation.title;
			viewModel.nurseStationId = httpData.nurseStation.idUlid;
			viewModel.nurseStationQueueSlot = httpData.nurseStation.queueSlot ?? 1;
			if (httpData.nurseStation.stationType) {
				viewModel.stationTypeValue = httpData.nurseStation.stationType.label;
				viewModel.stationTypeId = httpData.nurseStation.stationType.idInt;
			}
		}
		if (httpData.medicalServiceOrganization) {
			viewModel.institutionName = httpData.medicalServiceOrganization.title;
			viewModel.msoIdUlid = httpData.medicalServiceOrganization.idUlid;
			viewModel.msoTypeId = httpData.medicalServiceOrganization.msoType.idInt;
			viewModel.msoTypeValue = httpData.medicalServiceOrganization.msoType.label;
		}
		viewModel.startDateTimeUTC = formatDateTime(httpData.scheduledStartDatetime, "DD-MM-YYYY HH:mm");
		viewModel.startDateTimeFormatted = formatLocalDateTime(httpData.scheduledStartDatetime, "DD-MM-YYYY HH:mm");
		viewModel.startDateTime = formatLocalDateTime(httpData.scheduledStartDatetime);
		viewModel.endDateTime = formatLocalDateTime(httpData.scheduledEndDatetime);
		viewModel.date = httpData.scheduledStartDatetime;
		viewModel.startTime = formatDateTime(httpData.scheduledStartDatetime, "HH:mm");
		viewModel.endTime = formatDateTime(httpData.scheduledEndDatetime, "HH:mm");
		viewModel.actualStartTime = formatLocalDateTime(httpData.actualStartDatetime, "HH:mm");
		viewModel.actualEndTime = httpData.actualEndDatetime && formatLocalDateTime(httpData.actualEndDatetime, "HH:mm");
		if (httpData.severity) {
			viewModel.severityId = httpData.severity.idInt;
			viewModel.severityValue = httpData.severity.label;
			viewModel.severityColor = getSeverityStatusColor(viewModel.severityValue as SeverityEnum);
			viewModel.severityIcon = getSeverityStatusIcon(viewModel.severityValue as SeverityEnum);
		}
		if (httpData.appointmentStatus) {
			viewModel.appointmentStatusId = httpData.appointmentStatus.idInt;
			viewModel.appointmentStatusValue = httpData.appointmentStatus.label;
		}
		viewModel.gender = httpData?.patient?.gender?.label;
		viewModel.nationality = httpData?.patient?.nationality?.label;
		viewModel.patientData = Person.mapFromMinifiedPatientDetails(httpData.patient);
		if (httpData.doctor) {
			viewModel.doctor = Person.mapFromMinifiedPatientDetails(httpData.doctor);
		}
		viewModel.patientId = httpData.patient.id;
		viewModel.paymentType = [];
		viewModel.paymentMethods = (httpData.paymentMethods || []).map(item =>
			PatientMedBenefitViewModel.mapFromHttpModel(item)
		).sort((a, b) => (a?.paymentPriority ?? 0) - (b?.paymentPriority ?? 0));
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

					const isExisting = acc.some(
						obj => obj.value === value && type.paymentTypeValue !== PaymentTypeEnum.INSURANCE
					);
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
					? PaymentTypeEnum.SELF_PAY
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
		viewModel.isVisitGenerated = httpData.isVisitGenerated;
		viewModel.appointmentNote = httpData.note;
		viewModel.recordVersion = httpData.recordVersion;
		const personInfo = Person.mapFromMinifiedPatientDetails(httpData.patient);
		viewModel = { ...personInfo, ...viewModel };
		if (httpData.patient) {
			viewModel.dob = httpData.patient.dob && formatDateTime(httpData.patient.dob as string, "DD-MM-YYYY");
			viewModel.age = viewModel.dob ? (getDateDiff(viewModel.dob).year as number) : null;
			viewModel.passportId = httpData.patient.passport;
			viewModel.citizenId = httpData.patient.citizenId;
			viewModel.nonThaiId = httpData.patient.nonThaiId;
			viewModel.isConcealPatient = httpData.patient.isConcealPatient;
		}
		viewModel.appointmentDocuments = httpData?.appointmentDocuments;
		viewModel.isTriage = httpData?.isTriage;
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
		viewModel.isConcealAppointment = httpData?.isConcealAppointment;
		viewModel.bookedDatetime = httpData?.bookedDatetime;
		viewModel.bookedByIdUlid = httpData?.bookedByIdUlid;
		viewModel.bookedBy = httpData?.bookedBy;
		viewModel.updatedAt = httpData.updatedAt;
		viewModel.patientRegistrationStatus = httpData.patientRegistrationStatus?.label;
		// viewModel.events = [AppointmentEventViewModel.mapForEventModel(viewModel)]

		if (httpData.telemedShippingType) {
			viewModel.telemedShippingType = httpData.telemedShippingType.idInt;
			viewModel.telemedShippingTypeValue = httpData.telemedShippingType.label;
		}
		viewModel.telemedShippingOutlet = httpData.telemedShippingOutlet;
		viewModel.telemedShippingPrimaryAddress = httpData.telemedShippingPrimaryAddress;
		viewModel.telemedShippingAddress = httpData.telemedShippingAddress;
		viewModel.telemedMeetingUrl = httpData.telemedMeetingUrl;
		viewModel.tempHn = httpData.tempHn;

		return viewModel;
	}
}

export class AppointmentEventViewModel {
	events: CalendarEvent = {} as CalendarEvent;

	static mapForEventModel(viewModel: AppointmentViewModel): AppointmentEventViewModel {
		const eventModel = new AppointmentEventViewModel();
		eventModel.events.start = new Date(viewModel.startDateTime);
		eventModel.events.end = new Date(viewModel.endDateTime);
		eventModel.events.title = viewModel.patientIdUlid;
		eventModel.events.meta = viewModel;
		return eventModel;
	}
}

export class AppointmentQueueViewModel extends Person {
	queueCount: number;
	isSelected: boolean;

	static mapFromHttpModel(httpData: IPersonMinified, count: number): AppointmentQueueViewModel {
		const viewData = new AppointmentQueueViewModel();
		Object.assign(viewData, Person.mapFromMinifiedPatientDetails(httpData));
		viewData.queueCount = count || 0;
		return viewData;
	}
}

export class OpdAppointmentViewModel extends AppointmentViewModel {
	isCheckedInAtNS: boolean;
	isCheckedInAtDr: boolean;
	forwardedDoctor: Person | null;
	labStatus: StatusEnum;
	labStatusIcon: string;
	labTotalOrderCount: number | null;
	labProcessedOrderCount: number | null;
	radioStatus: StatusEnum;
	radioStatusIcon: string;
	radioTotalOrderCount: number | null;
	radioProcessedOrderCount: number | null;
	hasMedicalPackage: boolean;
	medicalPackagesList: string[];
	profileLevelPatientData: ProfileLevelPatientDataViewModel;
	esiScore: number;
	hasAllergy: boolean;
	allergyCount: number;
	hasChronicDisease: boolean;
	appointmentStartDateTime: string;
	appointmentEndDateTime: string;
	chronicDiseaseCount: number;
	firstPatientJourney: string;
	patientJourney: IAppointmentJourney[];
	outstandingPayment: number;
	doctorStatusIcon: string;
	originDepartmentName: string;
	appointmentTypeColor: string;
	isNewCase: boolean;
	visitType: string;
	visitTypeId: number;
	isCheckingIn: boolean;
	isSubmitting: boolean;
	nurseVisitStatus: string;
	doctorVisitStatus: string;
	visitStatus: string;
	visitStatusColor: string;
	nurseVisitStatusColor: string;
	doctorVisitStatusColor: string;
	isBillPaid: boolean;
	visitEndDateTime: string;
	visitStartDateTime: string;
	appointmentDate: string;
	isCheckInPatient: boolean;
	visitOrigin: IMasterData;
	ipdPatientVisitUuid?: string;
	ipdPatientVisit: VisitViewModel;
	arrivedBy: IMasterData;
	arrivedByLabel: string;
	severity: IMasterData;
	opdPatientVisitUuid: string | null;
	labCount: number;
	radiologyCount: number;
	labCompletedCount: number;
	radiologyCompletedCount: number;
	consultantId: number;
	admitRequestId: number;
	queueId: number;
	visit_queue?: OPDVisitQueueViewModel;
	nurseCheckInDatetime: string | null;
  opdPatientVisit:OPDPatientVisit;

	static mapFromHttpModel(httpData: IOpdAppointment): OpdAppointmentViewModel {
		const viewData = new OpdAppointmentViewModel();
		Object.assign(viewData, AppointmentViewModel.mapForViewModel(httpData));
		if (httpData?.appointmentDatetime) {
			viewData.appointmentDate = formatDateTime(httpData?.appointmentDatetime, "DD-MM-YYYY HH:mm");
		} else {
			viewData.appointmentDate = httpData?.appointmentDatetime;
		}
		viewData.consultantId = httpData?.consultId;
		viewData.queueId = httpData?.queueId;
		viewData.isCheckedInAtNS = httpData.isCheckedInAtNS;
		viewData.isCheckedInAtDr = httpData.isCheckedInAtDr;
		viewData.visitNumber = httpData?.id;
		viewData.appointmentId = httpData?.appointmentId;
		viewData.parentAppointmentId = httpData?.parentAppointmentId;
		if (httpData.forwardedDoctor) {
			viewData.forwardedDoctor = Person.mapFromMinifiedPatientDetails(httpData.forwardedDoctor);
		}
		viewData.visitType = httpData?.visitType?.label;
		viewData.visitTypeId = httpData?.visitType?.idInt;
		const labStatus = this.getOrderStatusAndIcon(httpData.labTotalOrderCount, httpData.labProcessedOrderCount);
		viewData.labStatus = labStatus[0];
		viewData.labStatusIcon = labStatus[1];
		viewData.labTotalOrderCount = httpData.labTotalOrderCount;
		viewData.labProcessedOrderCount = httpData.labProcessedOrderCount;
		const radioStatus = this.getOrderStatusAndIcon(httpData.radioTotalOrderCount, httpData.radioProcessedOrderCount);
		viewData.radioStatus = radioStatus[0];
		viewData.radioStatusIcon = radioStatus[1];
		viewData.radioTotalOrderCount = httpData.radioTotalOrderCount;
		viewData.radioProcessedOrderCount = httpData.radioProcessedOrderCount;
		viewData.hasMedicalPackage = httpData.hasMedicalPackage;
		viewData.medicalPackagesList = Array.isArray(httpData.medicalPackagesList) ? httpData.medicalPackagesList : [];
		viewData.esiScore = httpData.esiScore;
		viewData.profileLevelPatientData =
			httpData.patient?.profileLevelPatientData &&
			ProfileLevelPatientDataViewModel.mapFromHttpModel(httpData.patient.profileLevelPatientData);
		viewData.hasAllergy = httpData?.patient?.hasAllergy as boolean;
		viewData.isBillPaid = httpData.isBillPaid;
		if (httpData?.startDatetime) {
			viewData.visitStartDateTime = formatDateTime(httpData.startDatetime, "DD-MM-YYYY HH:mm");
		} else {
			viewData.visitStartDateTime = httpData?.startDatetime;
		}
		viewData.visitIdUlid = httpData.visitIdUlid;
		viewData.visitEndDateTime = httpData.endDatetime;
		viewData.hasChronicDisease = !isNullOrUndefined(
			viewData.profileLevelPatientData && viewData.profileLevelPatientData.chronicDiseaseCount
		);
		viewData.patientJourney = [];
		if (httpData?.patientJourneyLocation) {
			viewData.patientJourney = [];
			viewData.firstPatientJourney = httpData.patientJourneyLocation?.label;
		}
		if (httpData?.visitStatus) {
			viewData.visitStatus = httpData.visitStatus.label;
		}
		if (httpData?.nurseVisitStatus) {
			viewData.nurseVisitStatus = httpData.nurseVisitStatus.label;
			viewData.nurseVisitStatusColor = getAppointmentStatusColor(viewData?.nurseVisitStatus);
			viewData.visitStatusColor = getAppointmentStatusColor(viewData?.nurseVisitStatus);
		}
		if (httpData?.doctorVisitStatus) {
			viewData.doctorVisitStatus = httpData.doctorVisitStatus.label;
			viewData.doctorVisitStatusColor = getAppointmentStatusColor(viewData?.doctorVisitStatus);
			viewData.visitStatusColor = getAppointmentStatusColor(viewData?.doctorVisitStatus);
		}
		// viewData.outstandingPayment = httpData.outstandingPayment;
		if (httpData?.patientBilling?.outstanding_status?.name != OutstandingStatusEnum.NO_OUTSTANDING) {
			viewData.outstandingPayment = httpData?.patientBilling?.outstanding_amount ?? 0;
		} else {
			viewData.outstandingPayment = 0;
		}
		if (httpData.patient) {
			viewData.gender = httpData.patient.gender?.label;
			viewData.nonThaiId = httpData.patient.nonThaiId;
		}
		viewData.originDepartmentName = httpData.otherDepartment;
		viewData.appointmentTypeColor = getAppointmentTypeColor(viewData.appointmentTypeValue);
		viewData.isNewCase = httpData.isNewCase;
		if (viewData.appointmentStatusValue === AppointmentStatusEnum.CHECKED_IN) {
			viewData.appointmentStatusColor = StatusEnum.purple;
		}

		viewData.employeeId = httpData.patient.employeeId;
		viewData.visitOrigin = httpData.visitOrigin ?? {};
		viewData.ipdPatientVisitUuid = httpData.ipdPatientVisitUuid;
		viewData.ipdPatientVisit =
			(httpData.ipdPatientVisit as any) ??
			{}; /* TODO - API response not fair. Will replace by viewmodel based on that */ //VisitViewModel.mapForViewModel(httpData.ipdPatientVisit);
		viewData.arrivedBy = httpData.arrivedBy;
		viewData.arrivedByLabel = httpData.arrivedBy?.label;
		viewData.severity = httpData?.severity;
		viewData.opdPatientVisitUuid = httpData?.opdPatientVisitUuid;
		viewData.labCount = httpData?.labCount;
		viewData.radiologyCount = httpData?.radiologyCount;
		viewData.labCompletedCount = httpData?.labCompletedCount;
		viewData.radiologyCompletedCount = httpData?.radiologyCompletedCount;
		viewData.admitRequestId = httpData?.admitRequestId;
		viewData.nurseCheckInDatetime = httpData.nurseCheckInDatetime
			? formatLocalDateTime(httpData.nurseCheckInDatetime, "HH:mm")
			: null;
		viewData.opdPatientVisit=httpData?.opdPatientVisit
		return viewData;
	}

	static getOrderStatusAndIcon(
		totalOrderCount: number | null,
		processedOrderCount: number | null
	): [StatusEnum, string] {
		if (isNullOrUndefined(totalOrderCount) || (totalOrderCount !== 0 && processedOrderCount === 0)) {
			return [StatusEnum.neutral, "status"];
		} else if (processedOrderCount !== totalOrderCount) {
			return [StatusEnum.danger, "time"];
		} else {
			return [StatusEnum.cyan, "check"];
		}
	}
}

export class PatientJourneyView {
	journeyState: string;
	journeyTime: string;

	static mapForViewModel(httpData: IPatientJourney) {
		const viewData = new PatientJourneyView();
		if (httpData?.patientLocation) {
			viewData.journeyState = httpData?.patientLocation?.label;
		}
		viewData.journeyTime = formatLocalDateTime(httpData?.recordedAt, "HH:mm");
		return viewData;
	}
}

export class AppointmentHistoryViewModel {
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
	appointment_status_name: string;
	updated_at: string;
	updated_by_name: string;

	static mapFromHttpModel(httpData: IAppointmentHistory) {
		const viewData = new AppointmentHistoryViewModel();

		viewData.updated_at = httpData?.updated_at
			? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT)
			: "";
		viewData.updated_by_name = httpData?.updated_by_name;
		viewData.appointment_id = httpData.appointment_id;
		viewData.previous_schedule_date = httpData?.previous_schedule_date
			? formatLocalDateTime(httpData?.previous_schedule_date, "DD-MM-YYYY")
			: "";
		viewData.previous_start_time = httpData.previous_start_time
			? formatTime(httpData?.previous_start_time, "H:mm")
			: "";
		viewData.previous_end_time = httpData?.previous_end_time ? formatTime(httpData?.previous_end_time, "H:mm") : "";
		viewData.current_schedule_date = httpData?.current_schedule_date
			? formatLocalDateTime(httpData?.current_schedule_date, "DD-MM-YYYY")
			: "";
		viewData.current_start_time = httpData?.current_start_time ? formatTime(httpData?.current_start_time, "H:mm") : "";
		viewData.current_end_time = httpData.current_end_time ? formatTime(httpData?.current_end_time, "H:mm") : "";
		viewData.reason = httpData.reason;
		viewData.rescheduled_at = httpData.rescheduled_at;
		viewData.rescheduled_by = httpData.rescheduled_by;
		viewData.rescheduled_by_name = httpData.rescheduled_by_name;
		viewData.appointment_status = httpData.appointment_status;
		viewData.appointment_status_name = httpData.appointment_status?.name;

		return viewData;
	}
}
