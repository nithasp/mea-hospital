import { FormControl } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { QualificationViewModel } from "@shared/models/view/qualification.view";

interface IQualificationForm {
	idInt: FormControl<number | null> | number | null;
	staffIdUlid?: FormControl<string | null> | string | null;
	title: FormControl<string | null> | string | null;
	passingYear: FormControl<string | null> | string | null;
	field: FormControl<string | null> | string | null;
	institutionName: FormControl<string | null> | string | null;
	degree: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number | null;
}

export class QualificationForm implements IQualificationForm {
	idInt = new FormControl<number | null>(null);
	staffIdUlid = new FormControl<string | null>(null);
	title = new FormControl<string | null>(null, {
		nonNullable: true
	});
	passingYear = new FormControl<string | null>(null, {
		nonNullable: true
	});
	field = new FormControl<string | null>(null, {
		nonNullable: true
	});
	institutionName = new FormControl<string | null>(null, {
		nonNullable: true
	});
	degree = new FormControl<string | null>(null, {
		nonNullable: true
	});
	recordVersion = new FormControl<number | null>(null);
}

export class QualificationFormModel extends ProgressStatus implements IQualificationForm {
	idInt: number | null;
	title: string | null;
	passingYear: string | null;
	field: string | null;
	institutionName: string | null;
	degree: string | null;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: QualificationViewModel): QualificationFormModel {
		const formData = new QualificationFormModel();
		formData.idInt = viewData.idInt;
		formData.title = viewData.title;
		formData.passingYear = viewData.passingYear;
		formData.field = viewData.field;
		formData.institutionName = viewData.institutionName;
		formData.degree = viewData.degree;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
