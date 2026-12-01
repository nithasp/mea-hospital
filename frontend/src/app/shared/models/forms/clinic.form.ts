import { FormControl, Validators } from "@angular/forms";
import { EMAIL_PATTERN } from "@shared/constants/form-field";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { ClinicViewModel } from "@shared/models/view/clinic.view";

interface IClinicBasicDetailForm {
	msoIdUlid: FormControl<string | null> | string | null;
	companyId: FormControl<string> | string;
	companyName: FormControl<string> | string;
	logoDocIdUlid: FormControl<string | null> | string | null;
	logoPath: FormControl<string | null> | string | null;
	clinicId: FormControl<string> | string;
	clinicType: FormControl<number | null> | number | null;
	englishName: FormControl<string> | string;
	thaiName: FormControl<string> | string;
	regNo: FormControl<string> | string;
	startDate?: FormControl<string | null> | string | null;
	endDate?: FormControl<string | null> | string | null;
	phoneNumberCountryCode: FormControl<string | null> | string | null;
	phoneNumber: FormControl<string | null> | string | null;
	phoneNumberWithCountryCode: FormControl<string | null> | string | null;
	doctorLicenseHolderName: FormControl<string | null> | string | null;
	doctorLicenseHolderId: FormControl<string | null> | string | null;
	website: FormControl<string | null> | string | null;
	email: FormControl<string> | string;
	socialMediaId: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
  isActive?: FormControl<boolean | null> | boolean | null;
}

export class ClinicBasicDetailForm implements IClinicBasicDetailForm {
	msoIdUlid = new FormControl<string | null>(null);
	companyId = new FormControl<string>("", { nonNullable: true });
	companyName = new FormControl<string>("", { nonNullable: true });
	logoDocIdUlid = new FormControl<string | null>(null);
	logoPath = new FormControl<string | null>(null);
	clinicId = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	clinicType = new FormControl<number | null>(null);
	englishName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	thaiName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	regNo = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	startDate = new FormControl<string | null>(null);
  endDate = new FormControl<string | null>(null);
	phoneNumberCountryCode = new FormControl<string | null>(null);
	phoneNumber = new FormControl<string | null>(null);
	phoneNumberWithCountryCode = new FormControl<string | null>(null);
	doctorLicenseHolderName = new FormControl<string | null>(null);
	doctorLicenseHolderId = new FormControl<string | null>(null);
	website = new FormControl<string | null>(null);
	email = new FormControl<string>("", {
		validators: [Validators.required, Validators.pattern(EMAIL_PATTERN)],
		nonNullable: true
	});
	socialMediaId = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
  isActive = new FormControl<boolean | null>(false);

}

export class ClinicBasicDetailFormModel implements IClinicBasicDetailForm, IConcurrencyRequest {
	msoIdUlid: string | null;
	companyId: string;
	companyName: string;
	logoDocIdUlid: string | null;
	logoPath: string | null;
	clinicId: string;
	clinicType: number | null;
	englishName: string;
	thaiName: string;
	regNo: string;
	startDate?: string;
  endDate?: string;
	phoneNumberCountryCode: string | null;
	phoneNumber: string | null;
	phoneNumberWithCountryCode: string | null;
	doctorLicenseHolderName: string | null;
	doctorLicenseHolderId: string | null;
	website: string | null;
	email: string;
	socialMediaId: string | null;
	note: string | null;
	recordVersion: number | undefined;
  isActive?: boolean;

	static mapFromViewModel(viewData: ClinicViewModel): ClinicBasicDetailFormModel {
		const formData = new ClinicBasicDetailFormModel();
		formData.msoIdUlid = viewData.idUlid;
		formData.logoDocIdUlid = viewData.logoDocIdUlid;
		formData.logoPath = viewData.logoPath;
		formData.companyId = viewData.companyId;
		formData.companyName = viewData.companyName;
		formData.clinicId = viewData.clinicId;
		formData.clinicType = viewData.clinicTypeId;
		formData.englishName = viewData.title;
		formData.thaiName = viewData.thaiTitle;
		formData.regNo = viewData.regNo;
		formData.startDate = viewData.startDate;
    formData.endDate = viewData.endDate;
		formData.phoneNumberCountryCode = viewData.phoneNumberCountryCode;
		formData.phoneNumber = viewData.phoneNumber;
		formData.phoneNumberWithCountryCode = viewData.phoneNumberWithCountryCode;
		formData.doctorLicenseHolderName = viewData.doctorLicenseHolderName;
		formData.doctorLicenseHolderId = viewData.doctorLicenseHolderId;
		formData.website = viewData.website;
		formData.email = viewData.email;
		formData.socialMediaId = viewData.socialMediaId;
		formData.note = viewData.note;
		formData.recordVersion = viewData.recordVersion;
    formData.isActive = viewData.isActive;
		return formData;
	}
}
