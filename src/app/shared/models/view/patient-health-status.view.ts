import { SeverityEnum } from "@shared/enums/severityEnum";
import { getSeverityStatusColor } from "@shared/functions/mass-add-utility.function";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAllergy, IPatientAllergyDrugSeverity, IPatientDrugFamily } from "@shared/models/interfaces/http/IPatientHealthStatus";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { IAttachmentV2 } from "@shared/models/interfaces/http/IAttachmentV2";
import { ICorpPharmacyItem } from "../interfaces/http/ICorpPharmacyItem";
import { GenericNameViewModel } from "./genric-name.view";
import { Person } from "./person.view";

function transformAllergyStatus(status: string): string {
  switch (status) {
    case 'AllergyConfirmed':
      return 'Allergy Confirmed';
    case 'NoKnownAllergy':
      return 'No Known Allergy';
    case 'UnderWatch':
      return 'Under Watch';
    default:
      return status;
  }
}
export class AllergyViewModel {
	idInt: string;
	title: string;
	symptoms: string;
	note: string;
	allergyCategory: IMasterData;
	noAllowAllergy: boolean;
	drugName: number;
	allergySeverityLevel: IPatientAllergyDrugSeverity;
	allergySeverityValue: string;
	durationInMonths: number;
	durationInYears: number;
	recordVersion: number;
	severityColor: Status;
	updatedAt: string;
	updatedBy: IRecordedBy;
  genericId: number | null;
	masGenericName: GenericNameViewModel | null;
	orderSeverityId: number;
	allergyStatus: string;
	drugGroup: number;
	naranjoScore: number;
  startDate: string;
  latestDate: string;
  attachFormData: number;
  masBucket: IAttachmentV2;
  durationValue: number;
	orderSeverity: IPatientAllergyDrugSeverity;
  masFamily: IPatientDrugFamily;
  displayAllergyStatus:string;
	updatedByPerson: Person;
  relation: IMasterData;
  relationId: number;
  relationName: string;
  result: IMasterData;
  resultId: number;
  resultName: string;
  cause: string;
  actualNaranjoScore: string;

	//getSeverityStatusColor

	static mapFormViewModel(httpData: IAllergy) {
		const viewModel = new AllergyViewModel();
		viewModel.idInt = httpData.idInt;
		viewModel.title = httpData.title;
		viewModel.symptoms = httpData.symptoms;
		viewModel.note = httpData.note;
		viewModel.allergyCategory = httpData.allergyCategory;
		viewModel.noAllowAllergy = httpData.noAllowAllergy;
		viewModel.drugName = httpData.drugName;
		viewModel.allergySeverityLevel = httpData.orderSeverity;
		viewModel.allergySeverityValue = httpData.allergySeverityLevel?.label;
		viewModel.durationInMonths = httpData.durationInMonths;
		viewModel.durationInYears = httpData.durationInYears;
		viewModel.recordVersion = httpData.recordVersion;
		viewModel.severityColor = httpData?.orderSeverity?.severity_type ? getSeverityStatusColor(httpData?.orderSeverity?.severity_type as SeverityEnum) : "none";
		viewModel.updatedAt = httpData.updatedAt;
		viewModel.updatedBy = httpData.updatedBy;
		if(httpData?.updatedBy?.personDetail) {
			viewModel.updatedByPerson = Person.mapFromMinifiedPatientDetails(httpData.updatedBy?.personDetail)
		}
		viewModel.genericId = httpData.genericId;
		viewModel.masGenericName = httpData?.masGenericName ? GenericNameViewModel.mapFromHttpModel(httpData.masGenericName) : null;
		viewModel.orderSeverityId = httpData.orderSeverityId;
		viewModel.allergyStatus = httpData.allergyStatus;
    viewModel.displayAllergyStatus=transformAllergyStatus(httpData?.allergyStatus);
		viewModel.drugGroup = httpData.drugGroup;
		viewModel.naranjoScore = httpData?.naranjoScore?.idInt;
		viewModel.startDate = httpData.startDate ?  formatLocalDateTime(httpData?.startDate, "YYYY-MM-DD") : "";
		viewModel.latestDate = httpData.endDate ?  formatLocalDateTime(httpData?.endDate, "YYYY-MM-DD") : "";
    viewModel.attachFormData = httpData.attachFormData;
		viewModel.masBucket = httpData.masBucket;
		viewModel.orderSeverity = httpData.orderSeverity;
		viewModel.masFamily = httpData.masFamily;
    viewModel.relation = httpData?.relation;
    viewModel.relationId = httpData?.relation?.idInt;
    viewModel.relationName = httpData?.relation?.label;
    viewModel.result = httpData?.result;
    viewModel.resultId = httpData?.result?.idInt;
    viewModel.resultName = httpData?.result?.label;
    viewModel.cause = httpData?.cause;
    viewModel.actualNaranjoScore = httpData?.naranjoScore?.label;
    
		return viewModel;
	}
}

/*export class DrugViewModel {
	idInt: string;
	title: string;
	tabletName: string;
	duration: string;
	status: string;
	symptoms: string;
	note: string;
	allergyCategory: number;
	noAllowAllergy: boolean;
	drugName: number;
	allergySeverityLevel: number;
	durationInMonths: number;
	durationInYears: number;
	recordVersion: number;

	static mapForViewModel(httpData: IDrug): DrugViewModel {
		const viewModel = new DrugViewModel();
		viewModel.idInt = httpData?.idInt;
		viewModel.title = httpData?.title;
		viewModel.tabletName = httpData?.tabletName;
		viewModel.duration = httpData?.duration;
		viewModel.status = httpData?.status;
		viewModel.symptoms = httpData?.symptoms;
		viewModel.note = httpData?.note;
		viewModel.allergyCategory = httpData?.allergyCategory;
		viewModel.noAllowAllergy = httpData?.noAllowAllergy;
		viewModel.drugName = httpData?.drugName;
		viewModel.allergySeverityLevel = httpData?.allergySeverityLevel;
		viewModel.durationInMonths = httpData?.durationInMonths;
		viewModel.durationInYears = httpData?.durationInYears;
		viewModel.recordVersion = httpData?.recordVersion;
		return viewModel;
	}
}*/

/*export class FoodViewModel {
	idInt: string;
	title: string;
	description: string;
	allergyCategory: number;
	noAllowAllergy: boolean;
	symptoms: string;
	drugName: number;
	allergySeverityLevel: number;
	note: string;
	durationInMonths: number;
	durationInYears: number;
	recordVersion: number;
	static mapForViewModel(httpData: IFood): FoodViewModel {
		const viewModel = new FoodViewModel();
		viewModel.idInt = httpData?.idInt;
		viewModel.title = httpData?.title;
		viewModel.allergyCategory = httpData?.allergyCategory;
		viewModel.symptoms = httpData?.symptoms;
		viewModel.noAllowAllergy = httpData?.noAllowAllergy;
		viewModel.drugName = httpData?.drugName;
		viewModel.note = httpData?.note;
		viewModel.allergySeverityLevel = httpData?.allergySeverityLevel;
		viewModel.durationInMonths = httpData?.durationInMonths;
		viewModel.durationInYears = httpData?.durationInYears;
		viewModel.recordVersion = httpData?.recordVersion;
		viewModel.description = httpData?.description;
		return viewModel;
	}
}*/

/*export class SubstanceViewModel {
	idInt: string;
	title: string;
	description: string;
	allergyCategory: number;
	noAllowAllergy: boolean;
	drugName: number;
	symptoms: string;
	allergySeverityLevel: number;
	durationInMonths: number;
	note: string;
	durationInYears: number;
	recordVersion: number;
	static mapForViewModel(httpData: ISubstance): SubstanceViewModel {
		const viewModel = new SubstanceViewModel();
		viewModel.idInt = httpData?.idInt;
		viewModel.title = httpData?.title;
		viewModel.allergyCategory = httpData?.allergyCategory;
		viewModel.noAllowAllergy = httpData?.noAllowAllergy;
		viewModel.symptoms = httpData?.symptoms;
		viewModel.drugName = httpData?.drugName;
		viewModel.allergySeverityLevel = httpData?.allergySeverityLevel;
		viewModel.note = httpData?.note;
		viewModel.durationInMonths = httpData?.durationInMonths;
		viewModel.durationInYears = httpData?.durationInYears;
		viewModel.recordVersion = httpData?.recordVersion;
		viewModel.description = httpData?.description;
		return viewModel;
	}
}*/

/*export class PregnancyDetailViewModel {
	symptoms: IChipSet[];
	gestationalAge: string;
	youngestChildAge: string;

	static mapFromHttpModel(httpData: IPregnancyDetail): PregnancyDetailViewModel {
		const viewData = new PregnancyDetailViewModel();
		viewData.symptoms = Array.isArray(httpData.symptoms)
			? httpData.symptoms.map(s => ({ id: s.idInt, value: s.label }))
			: [];
		viewData.gestationalAge = httpData.gestationalAge;
		viewData.youngestChildAge = httpData.youngestChildAge;
		return viewData;
	}
}*/
