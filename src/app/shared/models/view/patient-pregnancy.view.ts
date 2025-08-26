import { IPatientPregnancy } from "@shared/models/interfaces/http/IPatientPregnancy";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

export class PatientPregnancyViewModel {
	idInt: number;
	isPregnant: boolean;
	isBreastfeeding: boolean;
	gestationalAgeAt: string;
	gestationalAgeInWeeks: number;
	youngestChildAgeUnit: number;
	youngestChildAge: number;
  youngestChildAgeUnitLabel: string;
	recordVersion: number | undefined;
	updatedAt: string | null;
	updatedBy: IRecordedBy | null;
  isActive: number | null;


	static mapFromHttpModel(httpData: IPatientPregnancy): PatientPregnancyViewModel {
		const viewData = new PatientPregnancyViewModel();
		viewData.idInt = httpData?.idInt;
		viewData.isPregnant = httpData?.isPregnant;
		viewData.isBreastfeeding = httpData?.isBreastfeeding;
		viewData.gestationalAgeAt = httpData?.gestationalAgeAt;
		viewData.gestationalAgeInWeeks = httpData?.gestationalAgeInWeeks;
		viewData.youngestChildAgeUnit = httpData?.youngestChildAgeUnit?.idInt;
		viewData.youngestChildAgeUnitLabel = httpData?.youngestChildAgeUnit?.label;
		viewData.youngestChildAge = httpData?.youngestChildAge;
		viewData.recordVersion = httpData?.recordVersion;
		viewData.updatedAt = (httpData && httpData.updatedAt) || null;
		viewData.updatedBy = (httpData && httpData.updatedBy) || null;
    viewData.isActive = httpData?.isActive;
		return viewData;
	}
}
