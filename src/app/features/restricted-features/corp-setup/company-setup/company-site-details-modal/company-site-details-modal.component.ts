import { finalize } from "rxjs/operators";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CompanyFacilityEnum } from "@shared/enums/company-facility.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { CompanySiteDetailForm, CompanySiteDetailFormModel } from "@shared/models/forms/company.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { CompanyPayload } from "@shared/models/payload/company.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

@Component({
	selector: "app-company-site-details-modal",
	templateUrl: "./company-site-details-modal.component.html",
	styleUrls: ["./company-site-details-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class CompanySiteDetailsModalComponent extends BaseComponent implements OnInit {
	companyFacilityTypes: Array<IMasterData> = [];
	radioCompanyFacilityTypes: Array<IRadio> = [];
	siteDetailFormGroup: FormGroup<CompanySiteDetailForm>;

	companyFacilityEnum = CompanyFacilityEnum;

	isSubmitting = false;

	constructor(
		private fb: FormBuilder,
		private companyWrapperService: CompanyWrapperService,
		private masterDataService: MasterDataService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<CompanySiteDetailsModalComponent>,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			companyDetails: CompanyViewModel;
		}
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getFacilityTypes();
	}

	getFacilityTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.COMPANY_FACILITIES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.companyFacilityTypes = response.items;
					this.radioCompanyFacilityTypes = response.items.map(type => getRadioButtonInfoFromMasterData(type));
					this.setDefaultFacility();
				}
			});
	}

	initializeForm() {
		this.siteDetailFormGroup = this.fb.group<CompanySiteDetailForm>(new CompanySiteDetailForm());
		if (this.data.companyDetails) {
			this.siteDetailFormGroup.patchValue(
				CompanySiteDetailFormModel.mapFromViewModel(this.data.companyDetails.siteDetails)
			);
			this.formService.setInitialFormValue(this.siteDetailFormGroup.value);
		}
	}

	onFacilityChange(facilityType: number) {
		const selectedFacility = this.companyFacilityTypes.find(facility => facility.idInt === facilityType);
		if (selectedFacility) {
			this.siteDetailFormGroup.controls.facilityTypeValue.patchValue(selectedFacility.label);
			if (selectedFacility?.label === CompanyFacilityEnum.OTHER) {
				this.siteDetailFormGroup.controls.otherFacilityName.setValidators([Validators.required]);
			} else {
				this.siteDetailFormGroup.controls.otherFacilityName.clearValidators();
			}
			this.siteDetailFormGroup.controls.otherFacilityName.updateValueAndValidity();
		}
	}

	updateSiteDetails() {
		this.siteDetailFormGroup.markAllAsTouched();
		if (
			this.siteDetailFormGroup.invalid ||
			this.formService.compareValues(this.siteDetailFormGroup.value, this.matDialogRef)
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = CompanyPayload.mapFromViewModel(this.data.companyDetails);
		payload.mapSiteDetails(this.siteDetailFormGroup.value as CompanySiteDetailFormModel);
		this.companyWrapperService
			.addUpdateCompanyInfo(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.data.companyDetails?.siteDetails?.id
						? this.translocoService.translate("Details updated successfully", {}, "corpSetup")
						: this.translocoService.translate("Details added successfully", {}, "corpSetup");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private setDefaultFacility() {
		if (!this.data.companyDetails.siteDetails.id && this.companyFacilityTypes.length) {
			this.siteDetailFormGroup.patchValue({
				facilityType: this.companyFacilityTypes[0].idInt,
				facilityTypeValue: this.companyFacilityTypes[0].label
			});
		} else if (this.data.companyDetails.siteDetails?.id) {
			this.onFacilityChange(this.data.companyDetails.siteDetails.facilityId);
		}
	}
}
