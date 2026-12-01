import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { ClinicBasicDetailForm, ClinicBasicDetailFormModel } from "@shared/models/forms/clinic.form";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { getCurrentDateTime } from "@shared/functions";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";

@Component({
	selector: "app-clinic-basic-info-form",
	templateUrl: "./clinic-basic-info-form.component.html",
	styleUrls: ["./clinic-basic-info-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class ClinicBasicInfoFormComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() clinicData: ClinicViewModel;
	@Input() companyDetails: CompanyViewModel;

	basicDetailFormGroup: FormGroup<ClinicBasicDetailForm>;
	activeLang = TranslationLanguageEnum.ENGLISH;
	uploadImageEnum = UploadImageEnum;

	masterDataEnum = MasterDataEnum;
  isViewOnly = false;
  todayDate = getCurrentDateTime('YYYY-MM-DD');

	constructor(
		private fb: FormBuilder,
		private authenticationService: AuthenticationService,
		private autocompleteService: AutocompleteService,
		private translocoService: TranslocoService,
		private formService: FormService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.handleLanguageChange();
	}

  get startDate(){
    return this.basicDetailFormGroup.controls.startDate.value;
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
		this.basicDetailFormGroup = this.fb.group<ClinicBasicDetailForm>(new ClinicBasicDetailForm());
		if (this.clinicData) {
			this.basicDetailFormGroup.patchValue(ClinicBasicDetailFormModel.mapFromViewModel(this.clinicData));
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


  toggleChanged(event: MatSlideToggleChange){
    if(!event.checked){
      this.basicDetailFormGroup.controls.startDate.setValue(null);
      this.basicDetailFormGroup.controls.endDate.setValue(null);
    }else{
      this.basicDetailFormGroup.controls.startDate.setValue(this.todayDate);
    }
  }
}
