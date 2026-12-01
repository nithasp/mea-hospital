import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";
import { PatientViewModel } from "@shared/models/view/patient.view";

export interface IDecodedInfo {
	Profile_Image: string;
	NID_Number: string;
	Thai: IDecodedNameInfo;
	English: IDecodedNameInfo;
	Address: IDecodedAddressInfo;
	Gender: string;
	BirthDate: string;
	IssuePlace: string;
	IssueDate: string;
	ExpiryDate: string;
	IssueNumber: string;
}

export interface IDecodedAddressInfo {
	Number: string;
	Moo: string;
	Trok: string;
	Soi: string;
	Thanon: string;
	Tambon_Khwaeng: string;
	Amphoe_Khet: string;
	Changwat: string;
}

export interface IDecodedNameInfo {
	Title: string;
	FirstName: string;
	MiddleName: string;
	LastName: string;
}

export interface ICardReaderMergePatientData {
	columnName: string;
	columnDisplayKey: string;
	columnValueKey: string;
	columnData: ICardReaderColumnData[];
}

export interface ICardReaderColumnData {
	isSelected: boolean;
	patientData: PatientViewModel | CardReaderDecodedDataViewModel;
	displayValue: string;
	value: string | boolean | number;
	patientIdUlid: string;
	key: string;
}
