import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatient } from "@shared/models/interfaces/http/IPatient";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IAttachmentV2 } from "./IAttachmentV2";
import { ICorpPharmacyItem } from "./ICorpPharmacyItem";
import { IGenericName } from "./IGenericName";

export interface IAllergy {
	idInt: string;
	allergyCategory: IMasterData;
	title: string;
	drugName: number;
	allergySeverityLevel: IMasterData;
	durationInMonths: number;
	durationInYears: number;
	symptoms: string;
	note: string;
	patient: IPatient;
	patientIdUlid: string;
	noAllowAllergy: boolean;
	recordVersion: number;
	updatedAt: string;
	updatedBy: IRecordedBy;
  genericId: number | null;
	masGenericName: IGenericName | null;
	masFamily: IPatientDrugFamily;
	orderSeverityId: number;
	orderSeverity: IPatientAllergyDrugSeverity;
	allergyStatus: string;
	drugGroup: number;
	naranjoScore: IMasterData;
  startDate: string;
  endDate: string;
  latestDate: string;
  attachFormData: number;
  result: IMasterData;
  relation: IMasterData;
  cause: string;
  masBucket: IAttachmentV2;
}

export interface IPatientDrugFamily {
	id: number;
	drug_family_description: string;
	drug_family_name: string;
}

export interface IPatientSurgeryHistory {
	idInt: string;
	id: string;
	title: string;
	month: number;
	year: number;
	recordVersion: number;
	updatedAt: string;
	updatedBy: IRecordedBy;
}

export interface IPatientAddiction {
	idInt: string;
	addictionType: IMasterData;
	title: string;
	addictionFrequency: IMasterData;
	durationInYears: number;
	note: string;
	recordVersion: number;
	updatedAt: string;
	updatedBy: IRecordedBy;
}

export interface IPatientVaccination {
	idInt: string;
	vaccineName: string;
	batchNum: string;
	dose: number;
	vaccinationRoute: IMasterData;
	age: number;
	vaccinatedAt: string;
	vaccinationSource: IMasterData;
	vaccinatedBy: string;
	note: string;
	recordVersion: number;
	updatedAt: string;
	updatedBy: IRecordedBy;
}

export interface IPatientAllergyDrugSeverity {
	idInt: number;
	severity_type: string;
	color_code: string;
	severity_status: number;
}
