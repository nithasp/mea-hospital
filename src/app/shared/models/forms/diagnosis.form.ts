import { FormControl } from "@angular/forms";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { DiagnosisViewModel } from "@shared/models/view/chief-complaint.view";

export interface IDiagnosisForm {
	type: FormControl<string | null> | string | null;
	idUlid: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	isLock: FormControl<boolean> | boolean;
	showNote: FormControl<boolean> | boolean;
	title: FormControl<string | null> | string | null;
	diagnosisType: FormControl<number | null> | number | null;
	diagnosisTypeValue: FormControl<string | null> | string | null;
	icdType: FormControl<string | null> | string | null;
	icdTypeValue: FormControl<string | null> | string | null;
	borderColor: FormControl<string | null> | string | null;
	updatedAt: FormControl<string | null> | string | null;
	updatedBy: FormControl<IRecordedBy | null> | IRecordedBy | null;
}

export class DiagnosisForm implements IDiagnosisForm {
	type = new FormControl<string | null>(null);
	idUlid = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	isLock = new FormControl<boolean>(false, { nonNullable: true });
	showNote = new FormControl<boolean>(false, { nonNullable: true });
	title = new FormControl<string | null>(null);
	diagnosisType = new FormControl<number | null>(null);
	diagnosisTypeValue = new FormControl<string | null>(null);
	icdType = new FormControl<string | null>(null);
	icdTypeValue = new FormControl<string | null>(null);
	borderColor = new FormControl<string | null>(null);
	updatedAt = new FormControl<string | null>(null);
	updatedBy = new FormControl<IRecordedBy | null>(null);
}

export class DiagnosisFormModel implements IDiagnosisForm {
	type: string | null;
	note: string | null;
	isLock: boolean;
	showNote: boolean;
	title: string | null;
	idUlid: string | null;
	diagnosisType: number | null;
	diagnosisTypeValue: string | null;
	borderColor: string | null;
	icdType: string | null;
	icdTypeValue: string | null;
	updatedAt: string | null;
	updatedBy: IRecordedBy;
	isCurrent: boolean | null;

	static mapFormViewModel(viewData: DiagnosisViewModel) {
		const formData = new DiagnosisFormModel();
		formData.type = viewData.type;
		formData.idUlid = viewData.idUlid as string;
		formData.note = viewData.note;
		formData.isLock = viewData.isLock;
		formData.showNote = viewData.showNote;
		formData.title = viewData.title;
		formData.diagnosisType = viewData.diagnosisType;
		formData.diagnosisTypeValue = viewData.diagnosisTypeValue;
		formData.icdType = viewData.icdType as string;
		formData.updatedAt = viewData.updatedAt;
		formData.updatedBy = viewData.updatedBy;
		if (viewData.diagnosisTypeValue === DiagnosisTypeEnum.PRINCIPLE_DIAGNOSIS)
			formData.borderColor = "border-primary-default";
		else if (viewData.diagnosisTypeValue === DiagnosisTypeEnum.CHRONIC_DISEASE)
			formData.borderColor = "border-warn-400";
		else formData.borderColor = null;
		return formData;
	}
}
