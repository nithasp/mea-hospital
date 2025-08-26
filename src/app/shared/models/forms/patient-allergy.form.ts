import { FormControl, Validators } from "@angular/forms";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { getSeverityStatusColor } from "@shared/functions/mass-add-utility.function";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { AllergyViewModel } from "@shared/models/view/patient-health-status.view";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { IPatientAllergyDrugSeverity, IPatientDrugFamily } from "../interfaces/http/IPatientHealthStatus";
import { IAttachmentV2 } from "@shared/models/interfaces/http/IAttachmentV2";
import { ICorpPharmacyItem } from "../interfaces/http/ICorpPharmacyItem";
import { GenericNameViewModel } from "../view/genric-name.view";

interface IPatientAllergyForm {
	idInt: FormControl<string | null> | string | null;
	allergyCategory: FormControl<string | null> | string | null;
	allergyCategoryId: FormControl<number | null> | number | null;
	hasAllergy: FormControl<boolean | null> | boolean | null;
	title: FormControl<string | null> | string | null;
	allergySeverityLevel: FormControl<string | null> | string | null;
	allergySeverityLevelId: FormControl<number | null> | number | null;
	durationInMonths: FormControl<number | null> | number | null;
	durationInYears: FormControl<number | null> | number | null;
	symptoms: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
	genericId?: FormControl<number | null> | number | null;
	orderSeverityId?: FormControl<number | null> | number | null;
	allergyStatus?: FormControl<string | null> | string | null;
	drugGroup?: FormControl<number | null> | number;
  naranjoScore?: FormControl<number | null> | number | null;
  startDate?: FormControl<string | null> | string | null;
  latestDate?: FormControl<string | null> | string | null;
  attachForm?: FormControl<string | null> | string | null;
  attachFormData?: FormControl<number | null> | number | null;
  is_reload?: FormControl<boolean | null>| boolean | null;
  relation_id?: FormControl<number | null>| number | null;
  relation_name?: FormControl<string | null> | string | null;
  result_id?: FormControl<number | null>| number | null;
  result_name?: FormControl<string | null> | string | null;
  cause?: FormControl<string | null> | string | null;
  actualNaranJoScore?: FormControl<string | null> | string | null;

}

export class PatientAllergyForm implements IPatientAllergyForm {
	idInt = new FormControl<string | null>(null);
	allergyCategory = new FormControl<string | null>(null, Validators.required);
	allergyCategoryId = new FormControl<number | null>(null, Validators.required);
	hasAllergy = new FormControl<boolean | null>(null);
	title = new FormControl<string | null>(null);
	allergySeverityLevel = new FormControl<string | null>(null);
	allergySeverityLevelId = new FormControl<number | null>(null);
	durationInMonths = new FormControl<number | null>(null);
	durationInYears = new FormControl<number | null>(null);
	symptoms = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
	genericId = new FormControl<number | null>(null);
	masGenericName = new FormControl<any | null>(null);
	orderSeverityId = new FormControl<number | null>(null);
	allergyStatus = new FormControl<string | null>(null);
	drugGroup = new FormControl<number | null>(null);
	naranjoScore = new FormControl<number | null>(null, Validators.required);
	startDate = new FormControl<string | null>(null);
	latestDate = new FormControl<string | null>(null);
	attachForm = new FormControl<string | null>(null);
	attachFormData = new FormControl<number | null>(null);
	masFamily = new FormControl<any | null>(null);
  is_reload = new FormControl<boolean | null>(false);
  relation_id = new FormControl<number | null>(null);
  relation_name = new FormControl<string | null>(null);
  result_id = new FormControl<number | null>(null);
  result_name = new FormControl<string | null>(null);
  cause = new FormControl<string | null>(null);
  actualNaranJoScore = new FormControl<string | null>(null);

}

export class PatientAllergyFormModel implements IPatientAllergyForm {
	idInt: string | null;
	allergyCategory: string | null;
	allergyCategoryId: number | null;
	hasAllergy: boolean | null;
	title: string | null;
	allergySeverityLevel: string | null;
	allergySeverityLevelId: number | null;
	durationInMonths: number | null;
	durationInYears: number | null;
	symptoms: string | null;
	severityColor: Status;
	note: string | null;
	recordVersion?: number;
	genericId: number | null;
  masGenericName: GenericNameViewModel | null;
	orderSeverityId?: number;
	allergyStatus?: string | null;
	drugGroup?: number;
	naranjoScore?: number;
  startDate?: string;
  latestDate?: string;
  attachForm?: string;
  attachFormData?: number;
	updatedAt: string;
	updatedBy: IRecordedBy;
  masBucket: IAttachmentV2 | null;
	orderSeverity: IPatientAllergyDrugSeverity;
  masFamily: IPatientDrugFamily;
  is_reload?: boolean;
  relation_id?: number;
  relation_name?: string;
  result_id?: number;
  result_name?: string;
  cause?: string;
  actualNaranJoScore?: string;

	static mapFromViewModel(viewData: AllergyViewModel): PatientAllergyFormModel {
		const formData = new PatientAllergyFormModel();

		formData.idInt = viewData.idInt;
		formData.allergyCategory = viewData.allergyCategory?.label;
		formData.allergyCategoryId = viewData.allergyCategory?.idInt;
		formData.hasAllergy = viewData.noAllowAllergy;
		formData.title = viewData.title;
		formData.allergySeverityLevel = viewData.allergySeverityLevel?.severity_type ?? null;
		formData.allergySeverityLevelId = viewData.allergySeverityLevel?.idInt;
		formData.durationInMonths = viewData.durationInMonths;
		formData.durationInYears = viewData.durationInYears;
		formData.symptoms = viewData.symptoms;
		formData.note = viewData.note;
		formData.genericId = viewData.genericId;
		formData.orderSeverityId = viewData.orderSeverityId;
		formData.allergyStatus = viewData.allergyStatus;
		formData.naranjoScore = viewData.naranjoScore;
		formData.startDate = viewData.startDate;
		formData.latestDate = viewData.latestDate;
		formData.updatedAt = viewData.updatedAt;
		formData.updatedBy = viewData.updatedBy;
		formData.severityColor = getSeverityStatusColor(formData.allergySeverityLevel as SeverityEnum);
		formData.recordVersion = viewData.recordVersion;
    formData.attachFormData = viewData.attachFormData;
		formData.masBucket = viewData.masBucket;
		formData.masGenericName = viewData.masGenericName;
		formData.orderSeverity = viewData.orderSeverity;
		formData.masFamily = viewData.masFamily;
    formData.relation_id = viewData?.relationId;
    formData.relation_name = viewData?.relationName;
    formData.result_id = viewData?.resultId;
    formData.result_name = viewData?.resultName;
    formData.cause = viewData?.cause;
    formData.actualNaranJoScore = viewData?.actualNaranjoScore;

		return formData;
	}
}
