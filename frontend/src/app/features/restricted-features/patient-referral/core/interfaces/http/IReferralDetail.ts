import { IEmployee } from "./IEmployee";
import { IPatient } from "./IPatient";

export interface IReferralDetail {
	employee: IEmployee;
	patient: IPatient;
}
