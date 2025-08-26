import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { SeedConfigurationForm, SeedConfigurationFormModel } from "@shared/models/forms/seed-configuration.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { SeedConfigurationPayload } from "@shared/models/payload/seed-configuration.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { SeedConfigurationWrapperService } from "@shared/services/local-services/wrapper/seed-configuration-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

@Component({
	selector: "app-seed-configuration-details",
	templateUrl: "./seed-configuration-details.component.html",
	styleUrls: ["./seed-configuration-details.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class SeedConfigurationDetailsComponent extends BaseComponent implements OnInit {
	seedConfigurationIdUlid: any;
	isEditMode: any;
	isSubmitting: any;
	companyDetails: CompanyViewModel;

	seedConfigurationFormGroup: FormGroup<SeedConfigurationForm>;
	isLoading: boolean;

	appRoleStatus: Array<IRadio> = [
		{ value: true, label: this.translocoService.translate("Active", {}, "userManagementSetup") },
		{ value: false, label: this.translocoService.translate("Inactive", {}, "userManagementSetup") }
	];
	constructor(
		private fb: FormBuilder,
		private router: Router,
		private route: ActivatedRoute,
		private formService: FormService,
		private autocompleteService: AutocompleteService,
		private companyWrapperService: CompanyWrapperService,
		private seedConfigurationWrapperService: SeedConfigurationWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService
	) {
		super();
	}
	ngOnInit(): void {
		this.getCompanyDetail();
		this.handleParams();
		this.initializeForm();
		this.getSeedConfigurationById();
	}

	initializeForm() {
		this.seedConfigurationFormGroup = this.fb.group<SeedConfigurationForm>(new SeedConfigurationForm());
		if (this.isEditMode) {
			this.formService.setInitialFormValue(this.seedConfigurationFormGroup.value);
		}
	}
	handleParams() {
		this.seedConfigurationIdUlid = this.route.snapshot.paramMap.get("seedConfigurationIdUlid") || null;
		if (this.seedConfigurationIdUlid) {
			this.isEditMode = !!this.route.snapshot.data["isEditMode"];
		}
	}

	getCompanyDetail() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => (this.companyDetails = data)
			});
	}

	getSeedConfigurationById() {
		if (!this.companyDetails?.idUlid || !this.seedConfigurationIdUlid) {
			return;
		}
		this.seedConfigurationWrapperService
			.getSeedConfigurationTemplate(this.companyDetails.idUlid, this.seedConfigurationIdUlid)
			.subscribe({
				next: response => {
					if (response) {
						return;
					}
					this.seedConfigurationFormGroup.patchValue(SeedConfigurationFormModel.mapFromViewModel(response));
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	back() {
		this.navigateToListingWithPageState(this.router, this.isEditMode ? ["../.."] : [".."], {
			relativeTo: this.route
		});
	}

	addOrEditSeedConfiguration() {
		if (!this.companyDetails?.idUlid || !this.seedConfigurationIdUlid || !this.seedConfigurationFormGroup.invalid) {
			return;
		}

		const payload = this.getPayload();
		this.seedConfigurationWrapperService
			.addOrUpdateSeedConfiguration(this.seedConfigurationIdUlid, payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.back();
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}
	getPayload() {
		return SeedConfigurationPayload.mapFromFormModel(
			this.seedConfigurationFormGroup.value as SeedConfigurationFormModel
		);
	}
	religion = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.RELIGION);
	};
}
