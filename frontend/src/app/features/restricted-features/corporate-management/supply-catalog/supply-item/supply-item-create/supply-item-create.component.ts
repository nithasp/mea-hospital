import { finalize, of, switchMap, tap } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { CorpSupplyItemForm, CorpSupplyItemFormModel } from "@shared/models/forms/corp-supply-item.form";
import { CorpSupplyItemPayload } from "@shared/models/payload/corp-supply-item.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
	selector: "app-supply-item-create",
	templateUrl: "./supply-item-create.component.html",
	styleUrls: ["./supply-item-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSupplyCatalog" }]
})
export class SupplyItemCreateComponent extends BaseComponent implements OnInit {
	public supplyItemFormGroup: FormGroup<CorpSupplyItemForm>;
	public supplyItemId: string | number;
	public updatedAt?: string;
	public updatedByName?: string;
	public disableHistory: boolean = false;
	public isLoading: boolean = false;
	public waitingTimeUnit: AutoCompleteOption<any>[];
	public isSaved: boolean;
	public icon: string;
	public title: string;
	public description: string;
	public saveButtonIcon: string;
	public nextRoute: string;
  isSaving: boolean=false;

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private activateRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private supplyItemWrapperService: CorpSupplyItemWrapperService,
		private catalogPricingStateService: CatalogPricingStateService,
		private router: Router,
		private route: ActivatedRoute,
		private formService: FormService,
		private _confirmationGuard: ConfirmationGuard
	) {
		super();

		this._confirmationGuard.component = this;

		this.router.events.pipe(this.pickUntil()).subscribe(res => {
			if (res instanceof NavigationStart) this.nextRoute = res.url;
		});
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.supplyItemId = params.id;
		});
		this.initializeForm();
		this.setBreadcrumbV2();
	}

	private initializeForm() {
		this.supplyItemFormGroup = this.fb.group<CorpSupplyItemForm>(new CorpSupplyItemForm());
		if (this.catalogPricingStateService.currentItemFormDataValue) {
			this.supplyItemFormGroup.patchValue(this.catalogPricingStateService.currentItemFormDataValue.value);
			this.catalogPricingStateService.setItemFormData(this.supplyItemFormGroup);
		} else if (this.supplyItemId) {
			this.isLoading = true;
			this.supplyItemWrapperService
				.getSupplyItemById(Number(this.supplyItemId))
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: response => {
						this.updatedAt = response.updated_at;
						this.updatedByName = response.updated_by_name;
						const mappedData = CorpSupplyItemFormModel.mapFromViewModel(response);
						this.supplyItemFormGroup.patchValue(mappedData);
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		}
	}

	public hasChanges(): boolean {
		return this.nextRoute ? !this.supplyItemFormGroup.dirty : false;
	}

	public saveChanges() {
		return this.onSubmitSupplyItem(true);
	}

	public get customCondition$() {
		return this.supplyItemId
			? undefined
			: of(true).pipe(
					switchMap(() =>
						this.nextRoute ===
						`/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.supplyCatalog}/supply-item/pricing`
							? of(this.supplyItemFormGroup.valid)
							: of(true)
					),
					tap(() => {
						if (this.supplyItemFormGroup.invalid) {
							this.supplyItemFormGroup.markAllAsTouched();
							this.utilityService.scrollToError();
						}
					})
			  );
	}

	public onSubmitSupplyItem(isReturn: boolean = false) {
    this.isSaving=true;
		this.supplyItemFormGroup.markAllAsTouched();

		if (this.supplyItemFormGroup.invalid) return;
		const payload = CorpSupplyItemPayload.mapFromFormModel(
			this.supplyItemFormGroup.getRawValue() as CorpSupplyItemFormModel
		);
		this.isLoading = true;

		if (isReturn) {
			return this.updateSupplyItem(payload);
		}
		if (!this.supplyItemId) {
			this.addSupplyItem();
		} else {
			this.updateSupplyItem(payload);
		}
	}

	private addSupplyItem() {
		this.router.navigate([`/corporate-management/supply-catalog/supply-item/pricing`]);

		// if (this.catalogPricingStateService.basePricingFormDataValue?.valid) {
		// 	this.supplyItemWrapperService
		// 		.createItem(this.supplyItemFormGroup, this.catalogPricingStateService.basePricingFormDataValue)
		// 		.pipe(
		// 			this.pickFirstOrUntil(),
		//       finalize(() => (this.isLoading = false)),
		// 			tap({
		// 				next: res => {
		// 					const successMessage = this.translocoService.translate(
		// 						"supply_item_create_successfully",
		// 						{},
		// 						"corpSupplyCatalog"
		// 					);
		//           this.router.navigate(["../../"],{
		//             relativeTo: this.activateRoute
		//           })

		// 					this.utilityService.showSnackBarCloseLabel(successMessage);
		// 				},
		// 				error: err => {
		// 					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
		// 				}
		// 			})
		// 		)
		// 		.subscribe();
		// } else {
		// 	this.router.navigate([`/corporate-management/supply-catalog/supply-item/pricing`]);
		// }
	}

	private updateSupplyItem(payload: CorpSupplyItemPayload) {
    this.isSaving=true;
		this.supplyItemWrapperService
			.updateSupplyItem(Number(this.supplyItemId), payload)
			.pipe(finalize(() => (this.isLoading = false)))
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate(
						"supply_item_updated_successfully",
						{},
						"corpSupplyCatalog"
					);
					this.router.navigateByUrl(`/corporate-management/supply-catalog/supply-item`);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("supply_item", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/supply-catalog"
				},
				{
					label: this.translocoService.selectTranslate("supply_catalog", {}, "breadcrumb"),
					url: "/corporate-management/supply-catalog"
				},
				{
					label: this.translocoService.selectTranslate("supply_item", {}, "breadcrumb"),
					url: "/corporate-management/supply-catalog/supply-item"
				}
			]
		});
	}

	get isEdit() {
		return this.supplyItemId;
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();
		this.catalogPricingStateService.setItemFormData(this.supplyItemFormGroup);
	}
}
