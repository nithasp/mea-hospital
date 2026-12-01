import { finalize } from "rxjs/operators";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CompanyTypeEnum } from "@shared/enums/company-type.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { CompanyBasicDetailForm, CompanyBasicDetailFormModel } from "@shared/models/forms/company.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { CompanyPayload } from "@shared/models/payload/company.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";

@Component({
	selector: "app-company-basic-info-modal",
	templateUrl: "./company-basic-info-modal.component.html",
	styleUrls: ["./company-basic-info-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class CompanyBasicInfoModalComponent extends BaseComponent implements OnInit {
	basicDetailFormGroup: FormGroup<CompanyBasicDetailForm>;

	companyTypes: Array<IMasterData> = [];

	uploadImageEnum = UploadImageEnum;
	isSubmitting = false;

	masterDataEnum = MasterDataEnum;

	constructor(
		private fb: FormBuilder,
		private companyWrapperService: CompanyWrapperService,
		private masterDataService: MasterDataService,
		private autocompleteService: AutocompleteService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<CompanyBasicInfoModalComponent>,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: { viewData: CompanyViewModel }
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getCompanyTypes();
	}

	initializeForm() {
		this.basicDetailFormGroup = this.fb.group<CompanyBasicDetailForm>(new CompanyBasicDetailForm());
		if (this.data) {
			this.basicDetailFormGroup.patchValue(CompanyBasicDetailFormModel.mapFromViewModel(this.data.viewData));
			this.formService.setInitialFormValue(this.basicDetailFormGroup.value);
		}
	}

	updateBasicDetails() {
		this.basicDetailFormGroup.markAllAsTouched();
		if (
			this.basicDetailFormGroup.invalid ||
			(this.data && this.formService.compareValues(this.basicDetailFormGroup.value, this.matDialogRef))
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = CompanyPayload.mapFromFormModel(this.basicDetailFormGroup.value as CompanyBasicDetailFormModel);
		this.companyWrapperService
			.addUpdateCompanyInfo(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate(
						"Company basic details updated successfully",
						{},
						"corpSetup"
					);
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private getCompanyTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.COMPANY_TYPES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.companyTypes = response.items;
					this.setCompanyType();
				}
			});
	}

	private setCompanyType() {
		if (!this.basicDetailFormGroup.controls.companyType.value && this.companyTypes.length) {
			const corpCompanyType = this.companyTypes.find(type => type.label === CompanyTypeEnum.CORPORATE_COMPANY);
			this.basicDetailFormGroup.controls.companyType.patchValue(corpCompanyType?.idInt as number);
		}
	}
}
