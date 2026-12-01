import { FormControl, Validators } from "@angular/forms";
import { EMAIL_PATTERN } from "@shared/constants/form-field";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { HospitalViewModel } from "@shared/models/view/hospital.view";

interface IHospitalBasicDetailForm {
	msoIdUlid: FormControl<string | null> | string | null;
	companyId: FormControl<string> | string;
	companyName: FormControl<string> | string;
	logoDocIdUlid: FormControl<string | null> | string | null;
	logoPath: FormControl<string | null> | string | null;
	hospitalId: FormControl<string> | string;
	hospitalType: FormControl<number | null> | number | null;
	englishName: FormControl<string> | string;
	thaiName: FormControl<string> | string;
	regNo: FormControl<string> | string;
	startDate?: FormControl<string | null> | string | null;
	endDate?: FormControl<string | null> | string | null;
	phoneNumberCountryCode: FormControl<string | null> | string | null;
	phoneNumber: FormControl<string | null> | string | null;
	phoneNumberWithCountryCode: FormControl<string | null> | string | null;
	hospitalSize: FormControl<number | null> | number | null;
	bedCapacity: FormControl<number | null> | number | null;
	doctorLicenseHolderName: FormControl<string | null> | string | null;
	doctorLicenseHolderId: FormControl<string | null> | string | null;
	website: FormControl<string | null> | string | null;
	email: FormControl<string> | string;
	socialMediaId: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
  autoCharge: FormControl<boolean | null> | boolean | null;
  autoChargeType: FormControl<string | null> | string | null;
  autoChargeFee: FormControl<string | null> | string | null;
  isActive?: FormControl<boolean | null> | boolean | null;
}

export class HospitalBasicDetailForm implements IHospitalBasicDetailForm {
	msoIdUlid = new FormControl<string | null>(null);
	companyId = new FormControl<string>("", { nonNullable: true });
	companyName = new FormControl<string>("", { nonNullable: true });
	logoDocIdUlid = new FormControl<string | null>(null);
	logoPath = new FormControl<string | null>(null);
	hospitalId = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	hospitalType = new FormControl<number | null>(null, {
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
	regNo = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	startDate = new FormControl<string | null>(null);
	endDate = new FormControl<string | null>(null);
	phoneNumberCountryCode = new FormControl<string | null>(null);
	phoneNumber = new FormControl<string | null>(null);
	phoneNumberWithCountryCode = new FormControl<string | null>(null);
	hospitalSize = new FormControl<number | null>(null);
	bedCapacity = new FormControl<number | null>(null);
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
  autoCharge = new FormControl<boolean | null>(false);
  autoChargeType = new FormControl<string | null>(null);
  autoChargeFee = new FormControl<string | null>(null);
  isActive = new FormControl<boolean | null>(false);
}

export class HospitalBasicDetailFormModel implements IHospitalBasicDetailForm, IConcurrencyRequest {
	msoIdUlid: string | null;
	companyId: string;
	companyName: string;
	logoDocIdUlid: string | null;
	logoPath: string | null;
	hospitalId: string;
	hospitalType: number | null;
	englishName: string;
	thaiName: string;
	regNo: string;
	startDate?: string | null;
	endDate?: string | null;
	phoneNumberCountryCode: string | null;
	phoneNumber: string | null;
	phoneNumberWithCountryCode: string | null;
	hospitalSize: number | null;
	bedCapacity: number | null;
	doctorLicenseHolderName: string | null;
	doctorLicenseHolderId: string | null;
	website: string | null;
	email: string;
	socialMediaId: string | null;
	note: string | null;
	recordVersion: number | undefined;
  autoCharge: boolean;
  autoChargeType: string | null;
  autoChargeFee: string | null;
  isActive?: boolean;

	static mapFromViewModel(viewData: HospitalViewModel): HospitalBasicDetailFormModel {
		const formData = new HospitalBasicDetailFormModel();
		formData.msoIdUlid = viewData.idUlid;
		formData.companyId = viewData.companyId;
		formData.companyName = viewData.companyName;
		formData.logoDocIdUlid = viewData.logoDocIdUlid;
		formData.logoPath = viewData.logoUrl;
		formData.hospitalId = viewData.hospitalId;
		formData.hospitalType = viewData.typeId;
		formData.englishName = viewData.title;
		formData.thaiName = viewData.thaiTitle;
		formData.regNo = viewData.regNo;
		formData.startDate = viewData.startDate;
    formData.endDate = viewData.endDate;
		formData.phoneNumberCountryCode = viewData.phoneNumberCountryCode;
		formData.phoneNumber = viewData.phoneNumber;
		formData.phoneNumberWithCountryCode = viewData.phoneNumberWithCountryCode;
		formData.hospitalSize = viewData.sizeId;
		formData.bedCapacity = viewData.bedCapacity;
		formData.doctorLicenseHolderName = viewData.doctorLicenseHolderName;
		formData.doctorLicenseHolderId = viewData.doctorLicenseHolderId;
		formData.website = viewData.website;
		formData.email = viewData.email;
		formData.socialMediaId = viewData.socialMediaId;
		formData.note = viewData.note;
		formData.recordVersion = viewData.recordVersion;
    formData.autoCharge = viewData.autoCharge;
    formData.autoChargeType = viewData.autoChargeType;
    formData.autoChargeFee = viewData.autoChargeFee;
    formData.isActive = viewData.isActive;
		return formData;
	}
}
