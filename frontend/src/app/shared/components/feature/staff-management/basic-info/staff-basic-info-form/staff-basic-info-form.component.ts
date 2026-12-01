import { Moment } from "moment";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NationalityEnum } from "@shared/enums/nationality.enum";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { getAgeFromDate, getDefaultAgeConfig } from "@shared/functions/form.functions";
import { StaffBasicInfoForm, StaffBasicInfoFormModel } from "@shared/models/forms/staff.form";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IInputAgeConfig } from "@ui/controls/input-formatted/input-age/input-age.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-staff-basic-info-form",
	templateUrl: "./staff-basic-info-form.component.html",
	styleUrls: ["./staff-basic-info-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffBasicInfoFormComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() isPopupView = false;
	@Input() staffData?: StaffBasicInfoViewModel;
	@Input() staffType: StaffTypeEnum;
	@Input() isMedicalParty = false;

	protected readonly StaffTypeEnum = StaffTypeEnum;

	todayDate = getCurrentDateTime();

	nationalityEnum = NationalityEnum;
	uploadImageEnum = UploadImageEnum;

	organizationStaffType?: number | null = null;
	basicDetailFormGroup: FormGroup<StaffBasicInfoForm>;

	ageConfig: IInputAgeConfig;

	isProfileChanged: boolean = false;

	masterDataEnum = MasterDataEnum;
	language = TranslationLanguageEnum;

	constructor(
		private fb: FormBuilder,
		private autocompleteService: AutocompleteService,
		private staffWrapperService: StaffWrapperService,
		private masterDataService: MasterDataService,
		private formService: FormService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.setOrganizationStaffType();
		this.setStaffType();
		this.setAgeConfig();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["isMedicalParty"] && !changes["isMedicalParty"].firstChange) {
			this.setOrganizationStaffType();
		}
		if (changes["staffType"] && !changes["staffType"].firstChange) {
			this.setStaffType();
		}
		if (changes["staffData"] && !changes["staffData"].firstChange) {
			this.initializeForm();
			this.setOrganizationStaffType();
			this.setStaffType();
			this.setAgeConfig();
		}
	}

	setAgeConfig() {
		this.ageConfig = getDefaultAgeConfig(this.translocoService);
	}

	setOrganizationStaffType() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const type = this.isMedicalParty ? OrganizationStaffTypeEnum.MEDICAL : OrganizationStaffTypeEnum.NON_MEDICAL;
					this.organizationStaffType = response.items?.find(item => item.label === type)?.idInt;
					this.basicDetailFormGroup.controls.organizationStaffType.patchValue(this.organizationStaffType as number);
				}
			});
	}

	initializeForm() {
		this.basicDetailFormGroup = this.fb.group<StaffBasicInfoForm>(new StaffBasicInfoForm());
		if (this.staffType === StaffTypeEnum.DOCTOR) {
			this.basicDetailFormGroup.controls.professionalNumber.setValidators([Validators.required]);
			this.basicDetailFormGroup.controls.professionalNumber.updateValueAndValidity();
		}

		if (this.staffData) {
			this.isProfileChanged = !this.isProfileChanged;
			this.basicDetailFormGroup.patchValue(StaffBasicInfoFormModel.mapFromViewModel(this.staffData));
			getAgeFromDate(
				this.basicDetailFormGroup.controls.age,
				this.basicDetailFormGroup.controls.dateOfBirth.value as string
			);

			const firstNameThControl = this.basicDetailFormGroup.controls.firstNameTh;
			const firstNameEnControl = this.basicDetailFormGroup.controls.firstNameEn;

			if (firstNameThControl.value) {
				firstNameThControl.setValidators(Validators.required);
				firstNameEnControl.setValidators(null);
			} else {
				firstNameEnControl.setValidators(Validators.required);
				firstNameThControl.setValidators(null);
			}
			firstNameThControl.updateValueAndValidity();
			firstNameEnControl.updateValueAndValidity();

			this.formService.setInitialFormValue(this.basicDetailFormGroup.value);
		}
	}

	onNationalityChange(nationality: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (!Array.isArray(nationality)) {
			this.basicDetailFormGroup.controls.nationalityValue.patchValue(nationality?.value as string);
			if (this.basicDetailFormGroup.controls?.nationalityValue.value === NationalityEnum.OTHER) {
				this.basicDetailFormGroup.controls.otherNationalityLabel.setValidators([Validators.required]);
			} else {
				this.basicDetailFormGroup.controls.otherNationalityLabel.clearValidators();
				this.basicDetailFormGroup.controls.otherNationalityLabel.patchValue(null);
			}
			this.basicDetailFormGroup.controls.otherNationalityLabel.updateValueAndValidity();
		}
	}

	setInitials(initials: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>, isThai: boolean = true) {
		if (!initials) {
			this.basicDetailFormGroup.controls.titleEn.reset();
			this.basicDetailFormGroup.controls.titleTh.reset();
			return;
		}
		if (!Array.isArray(initials) && initials?.id) {
			if (isThai) {
				this.basicDetailFormGroup.controls.titleEn.patchValue(initials.id as number);
				this.basicDetailFormGroup.controls.titleEn.updateValueAndValidity();
			} else {
				this.basicDetailFormGroup.controls.titleTh.patchValue(initials.id as number);
				this.basicDetailFormGroup.controls.titleTh.updateValueAndValidity();
			}
		}
	}

	setAge(dob: Moment) {
		getAgeFromDate(this.basicDetailFormGroup.controls.age, dob);
	}

	private setStaffType() {
		this.staffWrapperService
			.getStaffType(this.isMedicalParty, this.staffType)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.basicDetailFormGroup.controls.staffType.patchValue(response?.idInt as number);
					this.basicDetailFormGroup.controls.staffTypeValue.patchValue(response?.label as string);
				}
			});
	}

	resetAge() {
		this.basicDetailFormGroup.controls.age.reset();
	}

	onFirstNameThEnBlur() {
		const firstNameEn = this.basicDetailFormGroup.controls.firstNameEn;
		const firstNameTh = this.basicDetailFormGroup.controls.firstNameTh;

		if (!(firstNameEn.value as string) && !(firstNameTh.value as string)) {
			firstNameEn.addValidators([Validators.required]);
			firstNameTh.addValidators([Validators.required]);
		} else if (firstNameEn.value && firstNameTh.value) {
		} else if (firstNameTh.value as string) {
			firstNameTh.addValidators([Validators.required]);
			firstNameEn.removeValidators([Validators.required]);
		} else {
			firstNameEn.addValidators([Validators.required]);
			firstNameTh.removeValidators([Validators.required]);
		}
		firstNameTh.updateValueAndValidity();
		firstNameEn.updateValueAndValidity();
	}
}
