import { IPatientLogin } from "../interfaces/http/IPatientLogin";
import { VisitViewModel } from "./visit.view";

export class PatientLoginViewModel extends VisitViewModel {
	telemedFormStatus: boolean;
	telemedicineConsentInformationEng: string;
	telemedicineConsentInformationThai: string;

	static mapFromHttpModel(httpData: IPatientLogin): PatientLoginViewModel {
		let viewData = new PatientLoginViewModel();
		viewData = { ...(VisitViewModel.mapForViewModel(httpData) as PatientLoginViewModel) };

		viewData.telemedFormStatus = httpData.patient.telemedFormStatus;
		viewData.telemedicineConsentInformationEng = httpData.patient.telemedicineConsentInformationEng;
		viewData.telemedicineConsentInformationThai = httpData.patient.telemedicineConsentInformationThai;

		return viewData;
	}
}
