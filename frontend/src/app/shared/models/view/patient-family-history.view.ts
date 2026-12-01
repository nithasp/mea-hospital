import { ICommonData, IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IPatientFamilyHistory,
	PatientFamilyHistoryDetail
} from "@shared/models/interfaces/http/IPatientFamilyHistory";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IChipSet } from "@ui/chips/chips.interfaces";

export class PatientFamilyHistoryViewModel {
	idUlid: string;
	id: string;
	title: string;
	patientFamilyHistoryDetails: Array<PatientFamilyHistoryDetail>;
	patientIdUlid: string;
	patientRelation: IMasterData;
	note: string;
	diseaseOfFather: Array<ICommonData>;
	diseaseOfFatherChips: IChipSet[];

	diseaseOfMother: Array<ICommonData>;
	diseaseOfMotherChips: IChipSet[];

	diseaseOfSiblings: Array<ICommonData>;
	diseaseOfSiblingsChips: IChipSet[];

	diseaseOfOther: Array<ICommonData>;
	diseaseOfOtherChips: IChipSet[];
	recordVersion: number;
	updatedAt: string | null;
	updatedBy: IRecordedBy | null;

	static mapFromHttpModel(httpData: IPatientFamilyHistory): PatientFamilyHistoryViewModel {
		const viewData = new PatientFamilyHistoryViewModel();
		viewData.idUlid = httpData?.idUlid;
		viewData.id = httpData?.id;
		viewData.title = httpData?.title;
		viewData.updatedAt = (httpData && httpData.updatedAt) || null;
		viewData.updatedBy = (httpData && httpData.updatedBy) || null;
		viewData.patientFamilyHistoryDetails = Array.isArray(httpData?.patientFamilyHistoryDetails)
			? httpData?.patientFamilyHistoryDetails
			: [];

		viewData.patientIdUlid = httpData?.patientIdUlid;
		viewData.patientRelation = httpData?.patientRelation;
		viewData.note = httpData?.note;

		viewData.diseaseOfFather = Array.isArray(httpData?.diseaseOfFather) ? httpData?.diseaseOfFather : [];
		viewData.diseaseOfFatherChips = Array.isArray(httpData?.diseaseOfFather)
			? httpData.diseaseOfFather.map(res => ({
					id: res.id,
					value: res.value
			  }))
			: [];
		viewData.diseaseOfMother = Array.isArray(httpData?.diseaseOfMother) ? httpData?.diseaseOfMother : [];
		viewData.diseaseOfMotherChips = Array.isArray(httpData?.diseaseOfMother)
			? httpData.diseaseOfMother.map(res => ({
					id: res.id,
					value: res.value
			  }))
			: [];
		viewData.diseaseOfSiblings = Array.isArray(httpData?.diseaseOfSiblings) ? httpData?.diseaseOfSiblings : [];
		viewData.diseaseOfSiblingsChips = Array.isArray(httpData?.diseaseOfSiblings)
			? httpData.diseaseOfSiblings.map(res => ({
					id: res.id,
					value: res.value
			  }))
			: [];
		viewData.diseaseOfOther = Array.isArray(httpData?.diseaseOfOther) ? httpData?.diseaseOfOther : [];
		viewData.diseaseOfOtherChips = Array.isArray(httpData?.diseaseOfOther)
			? httpData.diseaseOfOther.map(res => ({
					id: res.id,
					value: res.value
			  }))
			: [];
		viewData.recordVersion = httpData?.recordVersion;
		return viewData;
	}
}

/*export class PatientFamilyHistoryDetailsViewModel {
	idInt: string;
	id: string;
	title: string;
	note: string;
	patientFamilyHistoryIdUlid: string;
	patientRelation: IMasterData;
	patientIdUlid: string;
	patient: IPatient;
	recordVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;

	static mapFromHttpModel(httpData: PatientFamilyHistoryDetail): PatientFamilyHistoryDetailsViewModel {
		const viewData = new PatientFamilyHistoryDetailsViewModel();
		viewData.idInt = httpData.idInt;
		viewData.id = httpData.id;
		viewData.title = httpData.title;
		viewData.note = httpData.note;
		viewData.patientFamilyHistoryIdUlid = httpData.patientFamilyHistoryIdUlid;
		viewData.patientRelation = httpData.patientRelation;
		viewData.patientIdUlid = httpData.patientIdUlid;
		viewData.patient = httpData.patient;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedBy = httpData.updatedBy;
		viewData.updatedAt = httpData.updatedAt;
		return viewData;
	}
}*/
