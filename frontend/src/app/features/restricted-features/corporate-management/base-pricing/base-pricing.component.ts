/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { CommonModule } from "@angular/common";
import { Component, Input, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { ActivatedRoute, NavigationStart, Router, RouterLink, RouterLinkActive } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CorpCatalogPricingForm, PayerCorpPricingItemsForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";

import { PlanParameterComponent } from "./plan-parameter/plan-parameter.component";
import { StandardSellingPriceComponent } from "./standard-selling-price/standard-selling-price.component";
import { CorpManagementWrapperService } from "@shared/services/local-services/wrapper/corp-management-wrapper.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { PageEvent } from "@angular/material/paginator";
import { CorpManagementPayerPlanViewModel } from "@shared/models/view/corp-management-payer-plan.view";
import { ReferenceItemComponent } from "./reference-item/reference-item.component";
import { BasePricingWrapperService } from "@shared/services/local-services/wrapper/base-pricing-wrapper.service";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";
import { catchError, finalize, tap } from "rxjs";
import { IncomeTypeWrapperService } from "@shared/services/local-services/wrapper/income-type-wrapper.service";
import { IncomeTypeHttpService } from "@shared/services/local-services/http/income-type-http.service";
import { CatalogPricingItemViewModel } from "@shared/models/view/catalog-pricing-view";
import { PricingHistoryLogComponent } from "../pricing-history-log/pricing-history-log.component";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { IConfirmationGuard } from "@shared/guards/confirmation.guard";
import { IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { formatLocalDateTime, removeEmptyOrNullFromObject } from "@shared/functions";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ReimbursementModelEnum } from "@shared/enums/reimbursement-model.enum";
import { HistoryLogList } from "@shared/components/feature/history-log/history-log.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { error } from "highcharts";
import { CorpPricingModuleEnum } from "@shared/enums/corp-pricing-module.enum";

@Component({
	standalone: true,
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" },
		IncomeTypeWrapperService,
		IncomeTypeHttpService
	],
	selector: "app-base-pricing",
	templateUrl: "./base-pricing.component.html",
	styleUrls: ["./base-pricing.component.scss"],
	imports: [
		CommonModule,
		TranslocoModule,
		RouterLink,
		RouterLinkActive,
		ReactiveFormsModule,
		CardComponent,
		BlockInfoComponent,
		InputChipsComponent,
		InputTextComponent,
		SelectComponent,
		CardInnerComponent,
		InputSlideToggleComponent,
		InputTextareaComponent,
		InputCheckboxComponent,
		IconComponent,
		PricingHistoryLogComponent,
		ButtonComponent,
		StandardSellingPriceComponent,
		PlanParameterComponent,
		ReferenceItemComponent,
		LoaderContentComponent
	]
})
export class BasePricingComponent extends BaseComponent implements OnInit, OnDestroy, IConfirmationGuard {
	public basePricingForm: FormGroup<CorpCatalogPricingForm> = this.fb.group<CorpCatalogPricingForm>(
		new CorpCatalogPricingForm()
	);
	public isLoading: boolean = false;
	public isPayerPlanLoading: boolean = true;
	public itemId: number = 0;
	public data: CatalogPricingItemViewModel;
	public isPricingGetLoaded: boolean = false;
	public isSaved: boolean;
	public icon: string;
	public title: string;
	public description: string;
	public saveButtonIcon: string;
	public reimbursementModelEnum = ReimbursementModelEnum;
	public createSave: boolean;
  public pricingModuleEnum = CorpPricingModuleEnum;

	protected totalItems: number;
	protected showingItemMap: Map<number, CorpManagementPayerPlanViewModel> = new Map();

	@Input() catalogRoute: string = "";
	@Input() historyRoute: string = "";
  @Input() isModuleFrom: CorpPricingModuleEnum;

	@ViewChild("pricingHistoryLog") _pricingHistoryLogComponent: PricingHistoryLogComponent;

	private _pageFilters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 25
	};
	private _nextRoute: string | undefined;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		private fb: FormBuilder,
		private _corporateManagementWrapperService: CorpManagementWrapperService,
		private _basePricingWrapperService: BasePricingWrapperService,
		private _catalogPricingStateService: CatalogPricingStateService,
		private _formService: FormService,
		private sharedWrapperService: SharedWrapperService
	) {
		super();

		this.router.events.pipe(this.pickUntil()).subscribe(res => {
			if (res instanceof NavigationStart) this._nextRoute = res.url;
		});
	}

	get pageNumber(): number {
		return (this._pageFilters.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
			if (!isNaN(params["id"])) {
				this.itemId = Number(params["id"]);
				this.basePricingForm.controls.catalogId.setValue(Number(params["id"]));
			}
		});
		this.getEnumData();
	}

	override ngOnDestroy(): void {
		this._formService.setInitialFormValue({});

		super.ngOnDestroy();
		if (this._catalogPricingStateService.getPricingApiLoaded || !this.itemId) {
			this._catalogPricingStateService.setBasePricingFormData(this.basePricingForm);
		}
	}

	public get customCondition$() {
		return undefined;
	}

	public hasChanges(): boolean {
		return this.itemId
			? this.basePricingForm.pristine ?? this._formService.justCompareValues(this.basePricingForm.getRawValue())
			: true;
	}

	public saveChanges(): void {
		this.onSubmitPricingItem();
	}

	public discardChanges(): void {
		if (this.itemId) {
			this._catalogPricingStateService.setPricingGetLoaded(false);
		} else {
			this._catalogPricingStateService.setBasePricingFormData(null);
		}
	}

	onSubmitPricingItem() {
		if (this.basePricingForm.invalid) {
			this.basePricingForm.markAllAsTouched();
			this._utilityService.scrollToError();
			return;
		}

		if (
			this.basePricingForm.value.planParameter &&
			Array.from(this.basePricingForm.value.planParameter.values()).filter(formGroup => formGroup.invalid)?.length
		) {
			Array.from(this.basePricingForm.value.planParameter.values()).forEach(formGroup => formGroup.markAllAsTouched());
			this._utilityService.scrollToError();
			return;
		}
		this.isLoading = true;

		if (this.basePricingForm.value.itemId) {
			const payload: CorpCatalogPricingPayload = CorpCatalogPricingPayload.mapFromFormModel(this.basePricingForm.value);

			this._basePricingWrapperService
				.updatePricing(this.basePricingForm.value.itemId, payload)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						const message = this._translocoService.translate("pricing_update_successfully", {}, "corporateManagement");
						this._utilityService.showSnackBarCloseLabel(message);
						if (!this._nextRoute) {
							this.isSaved = true;
							this.router.navigate([`../../`], {
								relativeTo: this.activatedRoute
							});
						}
					},
					error: err => {
						this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else if ((!this.itemId && this._catalogPricingStateService.currentItemFormDataValue?.invalid) ?? true) {
			const defaultMessage = this._translocoService.translate(
				"main_item_information_is_invalid",
				{},
				"corporateManagement"
			);
      this.isLoading = false;
			this._utilityService.displayErrorSnackbarWithMessage(
				this._basePricingWrapperService.requiredMessage ?? defaultMessage
			);
		} else {
			const payload: CorpCatalogPricingPayload = CorpCatalogPricingPayload.mapFromFormModel(this.basePricingForm.value);

			(this.itemId
				? this._basePricingWrapperService.createPricing(payload)
				: this._basePricingWrapperService.createItem(
						this._catalogPricingStateService.currentItemFormDataValue,
						this.basePricingForm
				  )
			)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						this.isLoading = false;
					}),
					tap(() => {
						const message = this._translocoService.translate("pricing_create_successfully", {}, "corporateManagement");
						this._utilityService.showSnackBarCloseLabel(message);
					}),
					catchError(err => {
						this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
						throw err;
					})
				)
				.subscribe(res => {
					this.isSaved = true;
					this.router.navigate([`../../`], {
						relativeTo: this.activatedRoute
					});
				});
		}
	}

	pageChanges(data: PageEvent): void {
		this.setFilterPageV2(this._pageFilters, data);
		this._catalogPricingStateService.setBasePricingFormData(this.basePricingForm);
		this._getPayerPlan();
	}

	handleFilters(filterData: IFilterData) {
		this.formatFilterParams(filterData);
		this._getPayerPlan();
	}

	ontoggleHistoryList() {
		if (this.itemId) {
			this._corporateManagementWrapperService
				.getHistoryById(this.basePricingForm.value.itemId!, this.historyRoute)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: res => {
						this._pricingHistoryLogComponent.historyLogList = this.formateHistoryLogs(res);
						this._pricingHistoryLogComponent.toggleDrawer();
					}
				});
		}
	}

	private formateHistoryLogs(historyItemLogs: CatalogPricingItemViewModel[] = []): Array<HistoryLogList> {
		const lists: Array<HistoryLogList> = [];
		historyItemLogs.forEach((element: CatalogPricingItemViewModel) => {
			lists.push({
				title: `${element.updated_at ? formatLocalDateTime(element?.updated_at, DATETIME_DISPLAY_FORMAT) :"" } by ${element.updated_by_name ?? "N?A"}`,
				columns: [
					{
						name: "",
						value: element
					}
				],
				panelExpanded: false
			});
		});
		return lists;
	}

	getPricing() {
		if (this.itemId) {
			this._corporateManagementWrapperService
				.getPricingById(this.itemId, this.catalogRoute, this.isModuleFrom === this.pricingModuleEnum.MEDICAL_PACKAGE ? "pricing" : "item")
				.pipe(this.pickFirstOrUntil())
				.subscribe(res => {
					this.data = res;
					this.isPricingGetLoaded = true;
					this._catalogPricingStateService.setPricingGetLoaded(true);
					this.patchFormData(this.data);
				});
		}
	}

	patchFormData(data: CatalogPricingItemViewModel) {
		this.basePricingForm.patchValue({
			itemId: data.item_id,
			catalogId: data.pharmacy_drug_id,
			costPrice: data.cost_price,
			basedPrice: data.base_price,
			opdPrice: data.opd_price,
			ipdPrice: data.ipd_price,
			incomeTypeId: data.income_type_id,
			incomeType: data.income_type,
			billNumber: data.bill_number,
			billCode: data.bill_code,
			haveDiscount: data.have_discount,
			haveVat: data.have_vat,
			adpType: data.adp_type,
			adpCode: data.adp_code,
			productCategory: data.product_category_max,
			fwfItemCode: data.fwf_item_code,
			medicalExpensesSubcategory: data.medical_expenses_sub_category,
			treatmentCostGroup: data.treatment_cost_group,
			ucefCode: data.ucef_code,
			ucefName: data.ucef_name,
			stateItemCode: data.state_item_code,
			simbCategory: data.simb_category,
			updatedByName: data.updated_by_name,
			updatedAt: data.updated_at ? formatLocalDateTime(data?.updated_at, DATETIME_DISPLAY_FORMAT) : "",
      inventory_price_status: data.inventory_price_status,
      inventory_price: data.inventory_price,
		});
		const planParameterData = this.basePricingForm.controls.planParameter.value!;
		this.data.plan_parameter?.forEach(item => {
			const formGroup = planParameterData.get(item.planId);
			if (formGroup) {
				formGroup.patchValue(
					{
						pricingItemId: item.id,
						planId: item.planId,
						corpCompanyName: item.company_name,
						corpPlanName: item.plan_name,
						parameterIpdPrice: item.ipd_price,
						parameterOpdPrice: item.opd_price,
						parameterOpdDC: item.opd_discount,
						parameterIpdDC: item.ipd_discount,
						parameterOpdReimbPrice: item.opd_reimburse,
						parameterOpdReimbName: item.opd_reimburse_name,
						parameterIpdReimbPrice: item.ipd_reimburse,
						parameterIpdReimbName: item.ipd_reimburse_name,
						parameterIpdCover: item.is_ipd_cover,
						parameterOpdCover: item.is_opd_cover
					},
					{ emitEvent: false }
				);

				if (!formGroup.controls.parameterOpdCover.value) {
					formGroup.controls.parameterOpdReimbPrice.disable();
					formGroup.controls.parameterOpdReimbName.disable();
				} else {
					formGroup.controls.parameterOpdReimbPrice.enable();
					formGroup.controls.parameterOpdReimbName.enable();
				}

				if (!formGroup.value.parameterOpdPrice) {
					formGroup.controls.parameterOpdCover.disable();
				} else {
					formGroup.controls.parameterOpdCover.enable();
				}

				if (!formGroup.controls.parameterIpdCover.value) {
					formGroup.controls.parameterIpdReimbPrice.disable();
					formGroup.controls.parameterIpdReimbName.disable();
				} else {
					formGroup.controls.parameterIpdReimbPrice.enable();
					formGroup.controls.parameterIpdReimbName.enable();
				}

				if (!formGroup.value.parameterIpdPrice) {
					formGroup.controls.parameterIpdCover.disable();
				} else {
					formGroup.controls.parameterIpdCover.enable();
				}
			}
		});
		this._formService.setInitialFormValue(this.basePricingForm.getRawValue());
	}

	private getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.REIMBURSEMENT_MODEL })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const data = response.filter(item => item.value === this.reimbursementModelEnum.ITEM_LEVEL);
					this._pageFilters.reimbursement_model = data[0].id;
					this._getPayerPlan();
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private formatFilterParams(filterData: IFilterData) {
		this._pageFilters.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageFilters.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this._pageFilters);
	}

	private _getPayerPlan(): void {
		this.isPayerPlanLoading = true;

		this._corporateManagementWrapperService
			.getPayerPlans(this._pageFilters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isPayerPlanLoading = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response?.content) {
						this.showingItemMap.clear();
						this.basePricingForm.controls.planParameter.setValue(new Map());
						this.totalItems = 0;
						this._catalogPricingStateService.setPricingGetLoaded(false);
						return;
					}

					if (this._catalogPricingStateService.basePricingFormDataValue) {
						this.basePricingForm.patchValue(this._catalogPricingStateService.basePricingFormDataValue!.value);
					}

					this.showingItemMap.clear();

					const planParameterMap: Map<number, FormGroup<PayerCorpPricingItemsForm>> = this.basePricingForm.value
						.planParameter ?? new Map();

					for (const payerPlan of response.content) {
						const form: FormGroup<PayerCorpPricingItemsForm> =
							planParameterMap.get(payerPlan.id) ??
							new FormGroup(PayerCorpPricingItemsForm.mapFromViewModel(payerPlan));

						form.controls.corpCompanyName.setValue(payerPlan.information?.company_name ?? null);
						form.controls.corpPlanName.setValue(payerPlan.plan_name);

						this.showingItemMap.set(payerPlan.id, payerPlan);
						planParameterMap.set(payerPlan.id, form);
					}

					this.totalItems = response.total_elements ?? 0;
					this.basePricingForm.controls.planParameter.setValue(planParameterMap);
					this._formService.setInitialFormValue(this.basePricingForm.getRawValue());
					if (this.basePricingForm.value.haveDiscount) {
						this.basePricingForm.controls.discountToggleState?.setValue(
							!this.basePricingForm.controls.discountToggleState.value
						);
					}
					if (this.itemId && !this._catalogPricingStateService.getPricingApiLoaded) {
						this.getPricing();
					} else {
						this.isPricingGetLoaded = true;
					}
				},
				error: err => {
					this._utilityService.displayErrorSnackbar(err?.error?.data ?? err);
				}
			});
	}
}
