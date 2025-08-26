import { IEmployee } from "./IEmployee";
import { IPatient } from "./IPatient";

export interface IPatientSearch {
	employee: IEmployee;
	patient: IPatient;
}
