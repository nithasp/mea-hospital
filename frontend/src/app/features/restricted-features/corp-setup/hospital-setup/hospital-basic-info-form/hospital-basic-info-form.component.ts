import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HospitalSizeEnum } from "@shared/enums/hospital-size.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { HospitalBasicDetailForm, HospitalBasicDetailFormModel } from "@shared/models/forms/hospital.form";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { getCurrentDateTime } from "@shared/functions";

@Component({
	selector: "app-hospital-basic-info-form",
	templateUrl: "./hospital-basic-info-form.component.html",
	styleUrls: ["./hospital-basic-info-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class HospitalBasicInfoFormComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() hospitalData: HospitalViewModel;
	@Input() companyDetails: CompanyViewModel;

	basicDetailFormGroup: FormGroup<HospitalBasicDetailForm>;
	activeLang = TranslationLanguageEnum.ENGLISH;

	uploadImageEnum = UploadImageEnum;

	hospitalSizeEnum = HospitalSizeEnum;

	masterDataEnum = MasterDataEnum;
	resetContactFlag = false;
  todayDate = getCurrentDateTime();

	constructor(
		private fb: FormBuilder,
		private autocompleteService: AutocompleteService,
		private translocoService: TranslocoService,
		private formService: FormService
	) {
		super();
	}

  get startDate(){
    return this.basicDetailFormGroup.controls.startDate.value;
  }

	ngOnInit() {
		this.initializeForm();
		this.handleLanguageChange();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["companyDetails"] && changes["companyDetails"].currentValue) {
			const details = changes["companyDetails"].currentValue as CompanyViewModel;
			this.setCompanyDetails(details);
		}
	}

	handleLanguageChange() {
		this.translocoService.langChanges$.pipe(this.pickUntil()).subscribe({
			next: language => {
				this.activeLang = language as TranslationLanguageEnum;
				this.setCompanyDetails(this.companyDetails);
			}
		});
	}

	initializeForm() {
		this.basicDetailFormGroup = this.fb.group<HospitalBasicDetailForm>(new HospitalBasicDetailForm());
		this.setDefaultHospitalSize();
		if (this.hospitalData) {
			this.basicDetailFormGroup.patchValue(HospitalBasicDetailFormModel.mapFromViewModel(this.hospitalData));
			this.formService.setInitialFormValue(this.basicDetailFormGroup.value);
		}
		this.setCompanyDetails(this.companyDetails);
	}

	setCompanyDetails(details: CompanyViewModel) {
		if (!details) {
			return;
		}
		this.basicDetailFormGroup?.patchValue({
			companyName: this.activeLang === TranslationLanguageEnum.ENGLISH ? details.title : details.thaiTitle,
			companyId: details.idUlid
		});
	}

	setCountryCodeForPhoneNumber(selectedCountry: Country) {
		this.basicDetailFormGroup.controls.phoneNumberCountryCode.patchValue(selectedCountry.dialCode);
	}

	private setDefaultHospitalSize() {
		if (this.hospitalData && this.hospitalData.sizeId) {
			return;
		}
		this.autocompleteService.getMasterType(MasterDataEnum.HOSPITAL_SIZES).pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.basicDetailFormGroup.controls.hospitalSize.patchValue(
					response.find(data => data.value === this.hospitalSizeEnum.NONE)?.id as number
				);
			}
		});
	}

  toggleChanged(event: MatSlideToggleChange){
    if(!event.checked){
      this.basicDetailFormGroup.controls.startDate.setValue(null);
      this.basicDetailFormGroup.controls.endDate.setValue(null);
    }else{
      this.basicDetailFormGroup.controls.startDate.setValue(this.todayDate);
    }
  }
}
