import { finalize, Subject, takeUntil } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { getDefaultErrorHandlerConfig } from "@shared/functions/utility.functions";
import { CatalogMasterForm, CatalogMasterFormModel } from "@shared/models/forms/corp-catalog-master.form";
import { CorpCatalogMasterPayload } from "@shared/models/payload/corp-catalog-master-payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";

@Component({
	selector: "app-catalog-update",
	templateUrl: "./catalog-update.component.html",
	styleUrls: ["./catalog-update.component.scss"]
})
export class CatalogUpdateComponent extends BaseComponent implements OnInit, AfterViewInit {
	public catalogFormGroup: FormGroup<CatalogMasterForm>;
	public isLoading = false;
	public radiologyCatalogId: number;
	public updatedByName: string;
	public updatedAt: string;
	private unSub$: Subject<void> = new Subject<void>();

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_CATALOGS_FETCH);

	private formService;

	constructor(
		private utilityService: UtilityService,
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private router: Router,
		private corpCatalogMasterWrapperService: CorpCatalogMasterWrapperService,
		private catalogMasterStateService: CatalogMasterStateService,
		private fb: FormBuilder
	) {
		super();
		this.catalogMasterStateService.resetState();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.radiologyCatalogId = Number(params.id);
		});

		this.catalogMasterStateService._isFormValid$.pipe(takeUntil(this.unSub$)).subscribe(isFormValid => {
			if (isFormValid) {
				this.catalogFormGroup.markAllAsTouched();

				if (this.catalogFormGroup.valid) {
					this.updateCatalogInfo();
				}
			}
		});

		this.getCatalogBasicInfo();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, 750);
	}

	public goBack() {
		this.router.navigateByUrl(`corporate-management/catalog`);
	}

	public getCatalogBasicInfo() {
		if (this.radiologyCatalogId) {
			this.isLoading = true;

			this.corpCatalogMasterWrapperService
				.getCatalogMasterById(this.radiologyCatalogId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.updatedAt = response.updated_at ?? "";
						this.updatedByName = response.updated_by_name ?? "";

						const mappedData = CatalogMasterFormModel.mapFromViewModel(response);

						this.catalogFormGroup = this.fb.group<CatalogMasterForm>(new CatalogMasterForm());

						this.catalogFormGroup.patchValue(mappedData);
						this.isLoading = false;

						this.formService.setInitialFormValue(this.catalogFormGroup.value);
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		} else {
			this.catalogFormGroup = this.fb.group<CatalogMasterForm>(new CatalogMasterForm());
		}
	}

	public triggerTableFormValidation() {
		const validCatalogNames = ["Radiology", "Lab", "Supply", "Pharmacy", "Services", "Nutrition & Meal"];
		//TODO: this is a temp solution once other masters are completed this can be removed
		if (validCatalogNames.includes(this.catalogFormGroup.controls.catalog_name.value || "")) {
			this.catalogFormGroup.markAllAsTouched();

			this.catalogMasterStateService.setValidationTriggered(true);
			this.catalogMasterStateService.setRouteChangeable(false);
		} else {
			this.updateCatalogInfo();
		}
	}

	public updateCatalogInfo() {
		const payload = CorpCatalogMasterPayload.mapFromFormModel(
			this.catalogFormGroup.getRawValue() as CatalogMasterFormModel
		);

		this.catalogFormGroup.markAllAsTouched();

		if (this.catalogFormGroup.invalid) {
			return;
		}

		this.corpCatalogMasterWrapperService
			.updateCatalogMaster(this.radiologyCatalogId, payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.catalogMasterStateService.setSaveTriggered(true);

					const successMessage = this.translocoService.translate(
						"catalog_updated_successfully",
						{},
						"corpCatalogMaster"
					);

					const validCatalogNames = ["Radiology", "Lab", "Supply", "Pharmacy", "Services", "Nutrition & Meal"];
					//TODO: this is a temp solution once other masters are completed this can be removed
					if (!validCatalogNames.includes(this.catalogFormGroup.controls.catalog_name.value || ""))
						this.router.navigateByUrl(`corporate-management/catalog`);

					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("catalog_setting", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("catalog", {}, "breadcrumb"),
					url: "/corporate-management/catalog"
				},
				{
					label: this.translocoService.selectTranslate("catalog_config", {}, "breadcrumb"),
					url: "/corporate-management/catalog"
				},
				{
					label: this.translocoService.selectTranslate("catalog_setting", {}, "breadcrumb"),
					url: "/corporate-management/catalog"
				}
			]
		});
	}

	override ngOnDestroy(): void {
		this.catalogMasterStateService.resetState();
		this.unSub$.next();
		this.unSub$.complete();
	}
}
