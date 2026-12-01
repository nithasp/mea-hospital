import { isArray } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IDepartment,
	IDepartmentAssociationCheck,
	IDepartmentServiceArea,
	IDepartmentSpeciality,
	ISpeciality
} from "@shared/models/interfaces/http/IDepartment";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

export class SpecialityViewModel extends ConcurrencyRequest {
	idUlid: string;
	title: string;
	description: string;
	msoIdUlid: string;
	isActive: boolean;
	isUpdatingStatus?: boolean;

	static mapFromHttpModel(httpData: ISpeciality): SpecialityViewModel {
		const viewData = new SpecialityViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.title = httpData.title;
		viewData.description = httpData.description;
		viewData.msoIdUlid = httpData.msoIdUlid;
		viewData.isActive = httpData.isActive;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
		return viewData;
	}
}

export class DepartmentSpecialityViewModel {
	msoSpecialities: Array<ISpeciality>;
	msoIdUlid: string;

	static mapFromHttpModel(httpData: IDepartmentSpeciality): DepartmentSpecialityViewModel {
		const viewData = new DepartmentSpecialityViewModel();
		viewData.msoSpecialities = httpData.msoSpecialities;
		viewData.msoIdUlid = httpData.msoIdUlid;
		return viewData;
	}
}

export class DepartmentServiceAreaViewModel {
	msoServiceAreas: Array<IMasterData>;
	msoIdUlid: string;

	static mapFromHttpModel(httpData: IDepartmentServiceArea): DepartmentServiceAreaViewModel {
		const viewData = new DepartmentServiceAreaViewModel();
		viewData.msoServiceAreas = httpData.msoServiceAreas;
		viewData.msoIdUlid = httpData.msoIdUlid;
		return viewData;
	}
}

export class DepartmentViewModel extends ConcurrencyRequest {
	idUlid: string;
	companyId: string;
	companyName: string;
	entityId: string;
	entityName: string;
	parentMsoTypeId: number;
	parentMsoTypeValue: string;
	departmentId: string;
	departmentTypeId: number;
	departmentTypeValue: string;
	departmentName: string;
	serviceArea: Array<IMasterData>;
	serviceAreaChips: IChipSet[];
	serviceAreaSelectedOptions: AutoCompleteOption<IMasterData>[];
	speciality: SpecialityViewModel[];
	specialityChips: IChipSet[];
	note: string;
	isActiveDept: boolean;
	isUpdatingStatus: boolean;
  costCenter: string;

	static mapFromHttpModel(httpData: IDepartment): DepartmentViewModel {
		const viewData = new DepartmentViewModel();
		viewData.idUlid = httpData.idUlid;
    viewData.costCenter = httpData.costCenter;
		viewData.departmentId = httpData.id;
		viewData.departmentName = httpData.title;
		viewData.entityId = httpData.parentMsoIdUlid;
		viewData.entityName = "";
		if (httpData.parentMsoType) {
			viewData.parentMsoTypeId = httpData.parentMsoType.idInt;
			viewData.parentMsoTypeValue = httpData.parentMsoType.label;
		}
		if (httpData.msoDeptType) {
			viewData.departmentTypeId = httpData.msoDeptType.idInt;
			viewData.departmentTypeValue = httpData.msoDeptType.label;
		}
		viewData.serviceArea = httpData.msoServiceAreas || [];
		viewData.serviceAreaSelectedOptions = viewData.serviceArea.map(serviceArea => ({
			id: serviceArea.idInt,
			value: serviceArea.label,
			data: serviceArea
		}));
		viewData.serviceAreaChips = viewData.serviceArea.map(serviceArea => ({
			id: serviceArea.idInt,
			value: serviceArea.label
		}));
		viewData.speciality = isArray(httpData.msoSpecialities)
			? httpData.msoSpecialities.map(speciality => SpecialityViewModel.mapFromHttpModel(speciality))
			: [];
		viewData.specialityChips = viewData.speciality.map(speciality => ({
			id: speciality.idUlid,
			value: speciality.title
		}));
		viewData.note = httpData.note;
		viewData.isActiveDept = httpData.isActive;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedBy = httpData.updatedBy;
		viewData.updatedAt = httpData.updatedAt;
		return viewData;
	}
}

export class DepartmentAssociationCheckViewModel {
	ScheduleMasterDepartmentAssociation: boolean;
	canInactivate: boolean;

	static mapFromHttpModel(httpData: IDepartmentAssociationCheck): DepartmentAssociationCheckViewModel {
		const viewData = new DepartmentAssociationCheckViewModel();

		viewData.ScheduleMasterDepartmentAssociation = httpData?.ScheduleMasterDepartmentAssociation ?? false;

		viewData.canInactivate = [viewData.ScheduleMasterDepartmentAssociation].every(row => row === false);

		return viewData;
	}
}
