import { IPersonMinified } from "./IPersonDetail";
import { IVisit } from "./IVisit";

export interface IPatientLogin extends IVisit {
	patient: ITelemedPatientData;
}

export interface ITelemedPatientData extends IPersonMinified {
	telemedFormStatus: boolean;
	telemedicineConsentInformationEng: string;
	telemedicineConsentInformationThai: string;
}
