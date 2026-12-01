import { FormControl, Validators } from "@angular/forms";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { getSeverityStatusColor, getSeverityStatusIcon } from "@shared/functions/mass-add-utility.function";
import { AppointmentViewModel } from "@shared/models/view/appointment.view";
import { Person } from "@shared/models/view/person.view";
import { Status } from "@ui/shared-resources/computed-types/status.type";

import { VisitViewModel } from "../view/visit.view";

interface ICreateVisitForm {
	appointmentIdUlid: FormControl<string | null> | string | null;
	appointmentId: FormControl<string | null> | string | null;
	parentAppointmentId: FormControl<number | null> | number | null;
	visitIdUlid: FormControl<string | null> | string | null;
	visitType: FormControl<number | null> | number | null;
	visitTypeValue: FormControl<string | null> | string | null;
	visitNumber: FormControl<string | number | null> | string | number | null;
	msoTypeId: FormControl<number | null> | number | null;
	msoTypeValue: FormControl<string | null> | string | null;
	// instituteId: FormControl<string | null> | string | null;
	// instituteName: FormControl<string | null> | string | null;
	nursingStation: FormControl<string | null> | string | null;
	nursingStationValue: FormControl<string | null> | string | null;
	arrivalStatusId: FormControl<number | null> | number | null;
	severityTypeId: FormControl<number | null> | number | null;
	severityTypeValue: FormControl<string | null> | string | null;

	doctor: FormControl<string | null> | string | null;
	doctorValue: FormControl<string | null> | string | null;

	date: FormControl<string | null> | string | null;
	timeSlot: FormControl<string | null> | string | null;
	startTime: FormControl<string | null> | string | null;
	endTime: FormControl<string | null> | string | null;
	priority: FormControl<string | null> | string | null;
	priorityValue: FormControl<string | null> | string | null;
	appointmentNote: FormControl<string | null> | string | null;
	isTriage: FormControl<boolean | null> | boolean | null;
	isConceal: FormControl<boolean | null> | boolean | null;
	isSavedVisit: FormControl<boolean | null> | boolean | null;

  telemedShippingType: FormControl<number | null> | number | null;
  telemedShippingTypeValue: FormControl<string | null> | string | null;
  telemedShippingOutlet: FormControl<number | null> | number | null;
  telemedShippingPrimaryAddress: FormControl<string | null> | string | null;
  telemedShippingAddress: FormControl<string | null> | string | null;
  postalServiceType: FormControl<string | null> | string | null;
}

export class CreateVisitForm implements ICreateVisitForm {
  appointmentIdUlid = new FormControl<string | null>(null, { nonNullable: true });
	appointmentId = new FormControl<string | null>(null);
	parentAppointmentId = new FormControl<number | null>(null);
	visitIdUlid = new FormControl<string | null>(null, { nonNullable: true });
	visitType = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	visitTypeValue = new FormControl<string | null>(null, { nonNullable: true });
	visitNumber = new FormControl<string | number | null>(null, { nonNullable: true });
	msoTypeId = new FormControl<number | null>(null);
	msoTypeValue = new FormControl<string | null>("");
	// instituteId = new FormControl<string | null>(null, [Validators.required]);
	// instituteName = new FormControl<string | null>(null);
	departmentId = new FormControl<string | null>(null, [Validators.required]);
	departmentName = new FormControl<string | null>(null);
	nursingStation = new FormControl<string | null>(null, [Validators.required]);
	nursingStationValue = new FormControl<string | null>(null);
	arrivalStatusId = new FormControl<number | null>(null);
	severityTypeId = new FormControl<number | null>(null, { validators: [Validators.required] });
	severityTypeValue = new FormControl<string | null>("");

	doctor = new FormControl<string | null>(null, { nonNullable: true });
	doctorValue = new FormControl<string | null>(null);

	date = new FormControl<string | null>(null, { validators: [Validators.required] });
	priority = new FormControl<string | null>(null);
	priorityValue = new FormControl<string | null>(null);
	appointmentNote = new FormControl<string | null>(null);
	visitStatus = new FormControl<string | null>(null);
	isTriage = new FormControl<boolean | null>(false);
	isConceal = new FormControl<boolean | null>(false);
	isSavedVisit = new FormControl<boolean | null>(false);
	startTime = new FormControl<string | null>("", { validators: [Validators.required] });
	endTime = new FormControl<string | null>("", {
		validators: [Validators.required]
	});
	timeSlot = new FormControl<string | null>(null);

  telemedShippingType = new FormControl<number | null>(null);
  telemedShippingTypeValue = new FormControl<string | null>("");
  telemedShippingOutlet = new FormControl<number | null>(null);
  telemedShippingPrimaryAddress = new FormControl<string | null>("");
  telemedShippingAddress = new FormControl<string | null>("");
  postalServiceType = new FormControl<string | null>("");
}

export class CreateVisitFormModel implements ICreateVisitForm {
	appointmentIdUlid: string | null;
	appointmentId: string | null;
	parentAppointmentId: number | null;
	visitIdUlid: string | null;
	visitType: number | null;
	visitTypeValue: string | null;
	visitNumber: string | number | null;
	// instituteId: string | null;
	// instituteName: string | null;
	departmentId: string | null;
	departmentName: string | null;
	nursingStation: string | null;
	nursingStationValue: string | null;
	msoTypeId: number | null;
	msoTypeValue: string | null;
	doctor: string | null;
	doctorValue: string | null;
	doctorPerson: Person;

	date: string | null;
	availableTime: string | null;
	priority: string | null;
	priorityValue: string | null;
	appointmentNote: string | null;
  visitStatus: string | null;

	arrivalStatusId: number | null;
	severityTypeId: number | null;
	severityTypeValue: string | null;
	severityColor: Status;
	severityIcon: string;
	startTime: string | null;
	endTime: string | null;
	timeSlot: string | null;
	isTriage: boolean | null;
	isConceal: boolean | null;
	isSavedVisit: boolean | null;

  telemedShippingType: number | null;
  telemedShippingTypeValue: string | null;
  telemedShippingOutlet: number | null;
  telemedShippingPrimaryAddress:  string | null;
  telemedShippingAddress:  string | null;
  postalServiceType: string | null;

	static mapForFormModel(viewData: AppointmentViewModel | VisitViewModel) {
		const formData = new CreateVisitFormModel();
		if (viewData.hasOwnProperty("appointmentIdUlid")) {
			const apptData = viewData as AppointmentViewModel;
			formData.appointmentIdUlid = apptData.appointmentIdUlid;
			formData.appointmentId = apptData.appointmentId;
			formData.parentAppointmentId = apptData.parentAppointmentId;
			formData.visitType = apptData.appointmentTypeId;
			formData.visitTypeValue = apptData.appointmentTypeValue;
			formData.visitNumber = apptData.visitNumber;
			formData.appointmentNote = apptData.appointmentNote;
		  formData.visitStatus = null;
			formData.isConceal = (apptData.isConcealAppointment as boolean) || false;
		} else if (viewData.hasOwnProperty("visitIdUlid")) {
			const visitData = viewData as VisitViewModel;
			formData.visitIdUlid = visitData.visitIdUlid;
			formData.visitType = visitData.visitTypeId;
			formData.visitTypeValue = visitData.visitTypeValue;
			formData.visitNumber = visitData.visitId;
			formData.appointmentNote = visitData.visitNote;
			formData.visitStatus = visitData.visitStatusValue; // Nurse Checked In & Doctor Checked In
			formData.isConceal = (visitData.isConcealVisit as boolean) || false;
		}
		// formData.instituteId = viewData.institutionId;
		formData.departmentId = viewData.deptIdUlid;
		// formData.instituteName = viewData.institutionName;
		formData.departmentName = viewData.deptName;
		formData.doctor = viewData.doctor?.idUlid;
		formData.doctorValue = viewData.doctor?.firstName;
		formData.doctorPerson = viewData.doctor;
		formData.nursingStation = viewData.nurseStationId;
		formData.nursingStationValue = viewData.nurseStationValue;
		formData.date = viewData.date;
		formData.availableTime = null;
		formData.priority = null;
		formData.priorityValue = null;

		formData.msoTypeId = viewData.msoTypeId;
		formData.msoTypeValue = viewData.msoTypeValue;
		formData.arrivalStatusId = viewData.arrivedById;
		formData.severityTypeId = viewData.severityId;
		formData.severityTypeValue = viewData.severityValue;
		formData.severityColor = getSeverityStatusColor(viewData.severityValue as SeverityEnum);
		formData.severityIcon = getSeverityStatusIcon(viewData.severityValue as SeverityEnum);
		formData.startTime = viewData.startTime;
		formData.endTime = viewData.endTime;
		formData.isTriage = viewData.isTriage as boolean;
		formData.timeSlot = (viewData?.startTime ?? "") + " - " + (viewData?.endTime ?? "");

    formData.telemedShippingType = viewData?.telemedShippingType;
    formData.telemedShippingTypeValue = viewData?.telemedShippingTypeValue;
    formData.telemedShippingOutlet = viewData?.telemedShippingOutlet;
    formData.telemedShippingPrimaryAddress = viewData?.telemedShippingPrimaryAddress;
    formData.telemedShippingAddress = viewData?.telemedShippingAddress
    formData.postalServiceType = viewData?.telemedShippingPrimaryAddress ? 'primary_address': 'address';
		return formData;
	}
}
