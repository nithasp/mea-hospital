import { FormControl, Validators } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { DepartmentViewModel, SpecialityViewModel } from "@shared/models/view/department.view";

interface IDepartmentForm {
	idUlid?: FormControl<string | null> | string | null;
	companyId?: FormControl<string | null> | string | null;
	companyName: FormControl<string | null> | string | null;
	entityId?: FormControl<string | null> | string | null;
	entityName?: FormControl<string | null> | string | null;
	parentMsoTypeId: FormControl<number | null> | number | null;
	parentMsoTypeValue: FormControl<string | null> | string | null;
	departmentId: FormControl<string> | string;
	departmentTypeId: FormControl<number | null> | number | null;
	departmentTypeValue: FormControl<string | null> | string | null;
	departmentName: FormControl<string> | string;
	serviceArea: FormControl<Array<number>> | Array<number>;
	speciality: FormControl<Array<string>> | Array<string>;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
  costCenter : FormControl<string | null> | string;
}

export class DepartmentForm implements IDepartmentForm {
	idUlid = new FormControl<string | null>(null);
	companyName = new FormControl<string | null>(null);
	entityId = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	entityName = new FormControl<string | null>(null);
	parentMsoTypeId = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	parentMsoTypeValue = new FormControl<string | null>(null);
	departmentId = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	departmentTypeId = new FormControl<number | null>(null, {
    nonNullable: true
	});
	departmentTypeValue = new FormControl<string | null>(null);
	departmentName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	serviceArea = new FormControl<Array<number>>([], {
		validators: [Validators.required],
		nonNullable: true
	});
	speciality = new FormControl<Array<string>>([], {
		validators: [Validators.required],
		nonNullable: true
	});
	note = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
  costCenter  = new FormControl<string | null>(null);
}

export class DepartmentFormModel implements IDepartmentForm {
	idUlid: string | null;
	companyId: string | null;
	companyName: string | null;
	entityId: string | null;
	parentMsoTypeId: number;
	parentMsoTypeValue: string | null;
	entityName: string | null;
	departmentId: string;
	departmentTypeId: number | null;
	departmentTypeValue: string | null;
	departmentName: string;
	serviceArea: Array<number>;
	speciality: Array<string>;
	note: string | null;
	recordVersion?: number;
  costCenter: string;

	static mapFromViewModel(viewData: DepartmentViewModel): DepartmentFormModel {
		const formData = new DepartmentFormModel();
		formData.idUlid = viewData.idUlid;
		formData.companyId = viewData.companyId;
		formData.companyName = viewData.companyName;
		formData.entityId = viewData.entityId;
		formData.entityName = viewData.entityName;
		formData.parentMsoTypeId = viewData.parentMsoTypeId;
		formData.parentMsoTypeValue = viewData.parentMsoTypeValue;
		formData.departmentId = viewData.departmentId;
		formData.departmentTypeId = viewData.departmentTypeId;
		formData.departmentTypeValue = viewData.departmentTypeValue;
		formData.departmentName = viewData.departmentName;
		formData.serviceArea = viewData.serviceArea.map(value => value.idInt);
		formData.speciality = viewData.speciality.map(value => value.idUlid);
		formData.note = viewData.note;
		formData.recordVersion = viewData.recordVersion;
    formData.costCenter = viewData.costCenter
		return formData;
	}
}

interface ISpecialityForm {
	idUlid: FormControl<string | null> | string | null;
	title: FormControl<string> | string;
	description: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class SpecialityForm implements ISpecialityForm {
	idUlid = new FormControl<string | null>(null);
	title = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	description = new FormControl<string | null>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	recordVersion = new FormControl<number | null>(null);
}

export class SpecialityFormModel extends ProgressStatus implements ISpecialityForm, IConcurrencyRequest {
	idUlid: string | null;
	title: string;
	description: string | null;
	isActive: boolean;
	recordVersion?: number;

	static mapFromViewModel(viewData: SpecialityViewModel): SpecialityFormModel {
		const formData = new SpecialityFormModel();
		formData.idUlid = viewData.idUlid;
		formData.title = viewData.title;
		formData.description = viewData.description;
		formData.isActive = viewData.isActive;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
