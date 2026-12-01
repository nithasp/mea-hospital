import { AppointmentViewModel, OpdAppointmentViewModel } from "@shared/models/view/appointment.view";
import { PatientMedBenefitViewModel } from "@shared/models/view/patient.view";
import { Person } from "@shared/models/view/person.view";

export class GuideSlipViewModel {
	patientId: string;
	patientData: Person;
	visitNumber: string;
	paymentMethods: Array<PatientMedBenefitViewModel>;
	plansList?: Array<string>;
	bookedDatetime: string;
	nurseStationValue: string;
	deptName: string;
	doctor: Person;
	dob: string;
	gender: string;
	updatedAt: string;

	static mapForView(viewData: AppointmentViewModel | OpdAppointmentViewModel, isVisit = false) {
		const guideSlipData = new GuideSlipViewModel();
		guideSlipData.patientId = viewData?.patientId;
		guideSlipData.patientData = viewData?.patientData;
		guideSlipData.visitNumber = viewData.visitNumber ? viewData?.visitNumber.toString() : "";
		guideSlipData.paymentMethods = viewData?.paymentMethods;
		guideSlipData.plansList = viewData?.plansList;
		guideSlipData.bookedDatetime = isVisit
			? ((viewData as OpdAppointmentViewModel)?.visitStartDateTime as string)
			: (viewData?.bookedDatetime as string);
		guideSlipData.nurseStationValue = viewData?.nurseStationValue;
		guideSlipData.deptName = viewData?.deptName;
		guideSlipData.doctor = viewData?.doctor;
		guideSlipData.dob = viewData.dob ? viewData?.dob : "";
		guideSlipData.gender = viewData?.gender;
		guideSlipData.updatedAt = viewData?.updatedAt;
		return guideSlipData;
	}
}
