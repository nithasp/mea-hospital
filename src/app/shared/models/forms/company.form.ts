import { FormControl, Validators } from "@angular/forms";
import { EMAIL_PATTERN } from "@shared/constants/form-field";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import {
	CompanyHISInstallationDetailViewModel,
	CompanySiteDetailViewModel,
	CompanyViewModel
} from "@shared/models/view/company.view";

interface ICompanyBasicDetailForm {
	idUlid: FormControl<string | null> | string | null;
	logoDocIdUlid: FormControl<string | null> | string | null;
	logoPath: FormControl<string | null> | string | null;
	id: FormControl<string> | string;
	englishName: FormControl<string> | string;
	thaiName: FormControl<string> | string;
	taxId: FormControl<string | null> | string | null;
	companyType: FormControl<number | null> | number | null;
	companyCategory: FormControl<number | null> | number | null;
	companyStartDate: FormControl<string | null> | string | null;
	website: FormControl<string | null> | string | null;
	email: FormControl<string> | string;
	socialMediaId: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class CompanyBasicDetailForm implements ICompanyBasicDetailForm {
	idUlid = new FormControl<string | null>(null);
	logoDocIdUlid = new FormControl<string | null>(null);
	logoPath = new FormControl<string | null>(null);
	id = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	englishName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	thaiName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	taxId = new FormControl<string | null>(null);
	companyType = new FormControl<number | null>(null);
	companyCategory = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	companyStartDate = new FormControl<string | null>(null);
	website = new FormControl<string | null>(null);
	email = new FormControl<string>("", {
		validators: [Validators.required, Validators.pattern(EMAIL_PATTERN)],
		nonNullable: true
	});
	socialMediaId = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class CompanyBasicDetailFormModel implements ICompanyBasicDetailForm, IConcurrencyRequest {
	idUlid: string | null;
	logoDocIdUlid: string | null;
	logoPath: string | null;
	id: string;
	englishName: string;
	thaiName: string;
	taxId: string | null;
	companyType: number | null;
	companyCategory: number | null;
	companyStartDate: string | null;
	website: string | null;
	email: string;
	socialMediaId: string | null;
	note: string | null;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: CompanyViewModel): CompanyBasicDetailFormModel {
		const formData = new CompanyBasicDetailFormModel();
		formData.idUlid = viewData.idUlid;
		formData.logoDocIdUlid = viewData.logoDocIdUlid;
		formData.id = viewData.id;
		formData.englishName = viewData.title;
		formData.thaiName = viewData.thaiTitle;
		formData.taxId = viewData.taxId;
		formData.companyType = viewData.typeId;
		formData.companyCategory = viewData.categoryId;
		formData.companyStartDate = viewData.startDate;
		formData.website = viewData.website;
		formData.email = viewData.email;
		formData.socialMediaId = viewData.socialMediaId;
		formData.note = viewData.note;
		formData.recordVersion = viewData.recordVersion;
		formData.logoPath = viewData.logoPath;
		return formData;
	}
}

interface ICompanySiteDetailForm {
	facilityType: FormControl<number | null> | number | null;
	facilityTypeValue: FormControl<string | null> | string | null;
	otherFacilityName: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class CompanySiteDetailForm implements ICompanySiteDetailForm {
	facilityType = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	facilityTypeValue = new FormControl<string | null>(null);
	otherFacilityName = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class CompanySiteDetailFormModel implements ICompanySiteDetailForm, IConcurrencyRequest {
	facilityType: number;
	facilityTypeValue: string;
	otherFacilityName: string | null;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: CompanySiteDetailViewModel): CompanySiteDetailFormModel {
		const formData = new CompanySiteDetailFormModel();
		formData.facilityType = viewData.facilityId;
		formData.facilityTypeValue = viewData.facilityValue;
		formData.otherFacilityName = viewData.otherFacilityName;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}

interface ICompanyHISInstallationDetailForm {
	systemId: FormControl<string> | string;
	systemName: FormControl<string | null> | string | null;
	systemVersion: FormControl<string | null> | string | null;
	description: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class CompanyHISInstallationDetailForm implements ICompanyHISInstallationDetailForm {
	systemId = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	systemName = new FormControl<string | null>(null);
	systemVersion = new FormControl<string | null>(null);
	description = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class CompanyHISInstallationDetailFormModel implements ICompanyHISInstallationDetailForm, IConcurrencyRequest {
	systemId: string;
	systemName: string | null;
	systemVersion: string | null;
	description: string | null;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: CompanyHISInstallationDetailViewModel): CompanyHISInstallationDetailFormModel {
		const formData = new CompanyHISInstallationDetailFormModel();
		formData.systemId = viewData.systemId;
		formData.systemName = viewData.systemName;
		formData.systemVersion = viewData.systemVersion;
		formData.description = viewData.description;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
