import { ISearchHospitalType } from "./ISearchHospitalType";

export interface ISearchHospital {
	Id: string;
	Name: string;
	NameEn: string;
	HospitalType: ISearchHospitalType;
	Code: string;
}
