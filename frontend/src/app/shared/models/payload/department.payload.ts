import { isArray } from "@shared/functions/utility.functions";
import { DepartmentFormModel, SpecialityFormModel } from "@shared/models/forms/department.form";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { DepartmentViewModel, SpecialityViewModel } from "@shared/models/view/department.view";

export class DepartmentPayload extends ConcurrencyPayload {
	idUlid: string | null;
	id: string;
	title: string;
	parentMsoIdUlid: string | null;
	parentMsoType: number;
	msoDeptType: number;
	note: string | null;
	msoServiceAreas: number[];
	msoSpecialities: string[];
  costCenter: string | null;

	static mapFromFormModel(formData: DepartmentFormModel): DepartmentPayload {
		const payload = new DepartmentPayload();
		payload.idUlid = formData.idUlid;
		payload.id = formData.departmentId;
		payload.title = formData.departmentName;
		payload.parentMsoIdUlid = formData.entityId;
		payload.parentMsoType = formData.parentMsoTypeId;
		payload.msoDeptType = formData.departmentTypeId as number;
		payload.note = formData.note;
		payload.msoServiceAreas = isArray(formData.serviceArea) ? formData.serviceArea : [];
		payload.msoSpecialities = isArray(formData.speciality) ? formData.speciality : [];
		payload.recordVersion = formData.recordVersion;
    payload.costCenter = formData?.costCenter as string ?? null;
		return payload;
	}
}

export class DepartmentStatusPayload extends ConcurrencyPayload {
	isActive: boolean;

	static mapFromViewModel(viewData: DepartmentViewModel, isActive: boolean): DepartmentStatusPayload {
		const payload = new DepartmentStatusPayload();
		payload.isActive = isActive;
		payload.recordVersion = viewData.recordVersion;
		return payload;
	}
}

export class SelectedDepartmentSpecialityPayload extends ConcurrencyPayload {
	msoSpecialities: string[];

	static mapFromViewModel(recordVersion: number, msoSpecialities: string[]): SelectedDepartmentSpecialityPayload {
		const payload = new SelectedDepartmentSpecialityPayload();
		payload.recordVersion = recordVersion;
		payload.msoSpecialities = msoSpecialities;
		return payload;
	}
}

export class SelectedDepartmentServiceAreaPayload extends ConcurrencyPayload {
	msoServiceAreas: number[];

	static mapFromViewModel(recordVersion: number, msoServiceArea: number[]): SelectedDepartmentServiceAreaPayload {
		const payload = new SelectedDepartmentServiceAreaPayload();
		payload.recordVersion = recordVersion;
		payload.msoServiceAreas = msoServiceArea;
		return payload;
	}
}

export class SpecialityPayload extends ConcurrencyPayload {
	msoSpecialityIdUlid: string | null;
	title: string;
	description: string | null;
	isActive: boolean;

	static mapFromFormModel(formData: SpecialityFormModel): SpecialityPayload {
		const payload = new SpecialityPayload();
		payload.msoSpecialityIdUlid = formData.idUlid;
		payload.title = formData.title;
		payload.description = formData.description;
		payload.isActive = formData.isActive;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}

export class SpecialtyStatusPayload extends ConcurrencyPayload {
	isActive: boolean;

	static mapFromFormModel(viewData: SpecialityViewModel, isActive: boolean): SpecialtyStatusPayload {
		const payload = new SpecialtyStatusPayload();
		payload.isActive = isActive;
		payload.recordVersion = viewData.recordVersion;

		return payload;
	}
}
