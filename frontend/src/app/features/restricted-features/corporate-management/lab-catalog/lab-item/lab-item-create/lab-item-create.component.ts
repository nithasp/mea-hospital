import { finalize, map, Observable, of, switchMap, tap } from "rxjs";

import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	LabItemChoiceResultForm,
	LabItemChoiceResultFormModel,
	LabItemForm,
	LabItemFormModal,
	LabItemValueResultForm,
	LabItemValueResultFormModel
} from "@shared/models/forms/corp-lab-item.form";
import { LabItemPayload, LabResultPayload } from "@shared/models/payload/corp-lab-item.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { LabItemWrapperService } from "@shared/services/local-services/wrapper/corp-lab-item-wrapper.service";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { ConfirmationGuard, IConfirmationGuard } from "@shared/guards/confirmation.guard";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { CatalogLabStateService } from "@shared/services/local-services/state/catalog-lab-state.service";

@Component({
	selector: "app-lab-item-create",
	templateUrl: "./lab-item-create.component.html",
	styleUrls: ["./lab-item-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class LabItemCreateComponent extends BaseComponent implements OnInit, OnDestroy, IConfirmationGuard {
	public labItemFormGroup: FormGroup<LabItemForm>;
	public isLoading = false;
	public waitingTimeUnit: AutoCompleteOption<any>[] = [];
	public labItemId: number = 0;
	public labResultData: any[];
	public tableFormData: any[] = [];
	public updatedByName?: string;
	public updatedAt?: string;
	public keyWords: IChipInputs[] = [];
	public disableHistory: boolean = true;
	public resultType: string;
	public selectedResultType: string | null;
	public labResultBulkDeleteIds: number[] = [];
	public labResultRecordDeleteIds: number[] = [];
	public isSaved: boolean;
	public icon: string;
	public title: string;
	public description: string;
	public saveButtonIcon: string;
  public noChanges: boolean;

	private _nextRoute: string;

	constructor(
		private labItemService: LabItemWrapperService,
		private utilityService: UtilityService,
		private activateRoute: ActivatedRoute,
		private fb: FormBuilder,
		private formService: FormService,
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private router: Router,
		private sharedWrapperService: SharedWrapperService,
		private catalogPricingStateService: CatalogPricingStateService,
		private _confirmationGuard: ConfirmationGuard,
    private _catalogLabStateService: CatalogLabStateService
	) {
		super();

		this._confirmationGuard.component = this;

		this.router.events.pipe(this.pickUntil()).subscribe(res => {
			if (res instanceof NavigationStart) this._nextRoute = res.url;
		});
	}

	public get customCondition$() {
		return this.labItemId
			? undefined
			: of(true).pipe(
					switchMap(() =>
						this._nextRoute ===
						`/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.labCatalog}/lab-item/0/pricing`
							? of(this.labItemFormGroup.valid)
							: of(true)
					),
					tap(() => {
						if (this.labItemFormGroup.invalid && this.labItemId === 0) {
							this.labItemFormGroup.markAllAsTouched();
							this.utilityService.scrollToError();
						}
					})
			  );
	}

	public hasChanges(): boolean {
		return this._nextRoute ? !this.labItemFormGroup.dirty : false;
	}

	public saveChanges() {
		return this.onSubmitLabItem(true);
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (!isNaN(params.id)) {
				this.labItemId = params.id;
			}
		});
		this.initializeForm();
		this.setBreadcrumbV2();
		this.getEnumData(EnumTypesApiEnum.TIME_UNIT);
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();

		this.catalogPricingStateService.setItemFormData(this.labItemFormGroup);
    this._catalogLabStateService.setLabResultData(this.tableFormData);
	}

	get isEdit() {
		return Boolean(this.labItemId);
	}

	initializeForm() {
		this.keyWords = [];
		if (this.labItemId) {
			this.labItemService.getLabItemById(this.labItemId).pipe(this.pickFirstOrUntil()).subscribe({
				next: response => {
					this.updatedAt = response.updated_at;
					this.updatedByName = response.updated_by_name;
					const mappedData = LabItemFormModal.mapFromViewModel(response);

					this.disableHistory = !response.check_history;
					this.labItemFormGroup = this.fb.group<LabItemForm>(new LabItemForm());
					this.resultType = response.result_type;
					this.labItemFormGroup.patchValue(mappedData as any);
					this.labItemFormGroup.controls.lab_category.patchValue(response.lab_category);
					this.tableFormData = response.lab_result?.map((row: any) => {
						let fg: FormGroup<LabItemValueResultForm> | FormGroup<LabItemChoiceResultForm>;

						if (this.resultType === "value") {
							fg = this.fb.group<LabItemValueResultForm>(new LabItemValueResultForm());
							const mappedData = LabItemValueResultFormModel.mapFromViewModel(row);
							fg.patchValue({ ...mappedData });
						} else {
							fg = this.fb.group<LabItemChoiceResultForm>(new LabItemChoiceResultForm());
							const mappedData = LabItemChoiceResultFormModel.mapFromViewModel(row);
							fg = LabItemChoiceResultFormModel.patchFormGroup(fg, mappedData);
						}
						return fg;
					});
					this.formService.setInitialFormValue(this.labItemFormGroup.getRawValue());
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
		} else {
			this.labItemFormGroup = this.fb.group<LabItemForm>(new LabItemForm());

			if (this.catalogPricingStateService.currentItemFormDataValue) {
				this.labItemFormGroup.patchValue(this.catalogPricingStateService.currentItemFormDataValue.value);
			}

      this.formService.setInitialFormValue(this.labItemFormGroup.getRawValue());
		}
	}

	getEnumData(enum_type: string) {
		let filters: any = {
			enum_type: enum_type
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (enum_type === EnumTypesApiEnum.TIME_UNIT) this.waitingTimeUnit = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public isResultFormValidated() {
		if (this.labItemFormGroup.controls.result_type.value !== "text") {
			return this.tableFormData.every((row: FormControl) => row.valid);
		} else {
			return true;
		}
	}

	public resultDataChanged(updatedData: any[]) {
		this.tableFormData = [...updatedData];
	}

  private areTableFormGroupsPristine(): boolean {
    return this.tableFormData.every((formGroup) => formGroup?.pristine);
  }

	onSubmitLabItem(isReturn: boolean = false) {
		this.labItemFormGroup.markAllAsTouched();

    this.noChanges = this.labItemFormGroup.pristine && this.areTableFormGroupsPristine();

		if (this.labItemFormGroup.controls.result_type.value !== "text") {
			this.tableFormData.forEach((row: FormControl) => row?.markAllAsTouched());
		}
		if (this.labItemFormGroup.invalid || !this.isResultFormValidated()) {
			this.utilityService.scrollToError();
			return;
		}
		const payload: any = LabItemPayload.mapFromFormModel(this.labItemFormGroup.getRawValue() as LabItemFormModal);

		if (this.labItemFormGroup.controls.result_type.value !== "text") {
			const resultData = this.tableFormData.map((row: FormControl) =>
				LabResultPayload.mapFromFormModel(row.getRawValue())
			);
			payload.lab_result = resultData ?? [];
		}
		payload.lab_result = payload.lab_result ?? [];

		this.isLoading = true;

		// HOTFIX: The confimation guard did not wait for save function to be done before re-initialize component.
		if (isReturn) {
			return this.updateLabItemObs(payload);
		}

		if (!this.labItemId) {
			this.addLabItem(payload);
		} else {
			this.deletingLabResult();
			this.updateLabItem(payload);
		}

		return;
	}

	private addLabItem(payload: any) {
		this.router.navigate([`/corporate-management/lab-catalog/lab-item/0/pricing`]);

		// if (this.catalogPricingStateService.basePricingFormDataValue?.valid) {
		// 	this.labItemService.addLabItem(payload).subscribe({
		// 		next: res => {
		// 			const successMessage = this.translocoService.translate(
		// 				"lab_item_create_successfully",
		// 				{},
		// 				"corporateManagement"
		// 			);
		// 			this.router.navigateByUrl(`/corporate-management/lab-catalog/lab-item`);
		// 			this.utilityService.showSnackBarCloseLabel(successMessage);
		// 		},
		// 		error: err => {
		// 			this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
		// 		}
		// 	});
		// } else {
		// 	this.router.navigate([`/corporate-management/lab-catalog/lab-item/0/pricing`]);
		// }
	}

	private updateLabItem(payload: any) {
    if(this.noChanges){
			const NoChangesMsg =this.translocoService.translate(
				"no_record_to_save",
				{},
				"corporateManagement"
			);
			this.utilityService.displayErrorSnackbarWithMessage(NoChangesMsg);
      return
		}
		this.labItemService.updateLabItem(this.labItemId, payload).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
        this.isSaved = true;
				const successMessage = this.translocoService.translate(
					"lab_item_updated_successfully",
					{},
					"corporateManagement"
				);
				if (!this._nextRoute) this.router.navigateByUrl(`/corporate-management/lab-catalog/lab-item`);

				this.utilityService.showSnackBarCloseLabel(successMessage);
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}

	private updateLabItemObs(payload: any) {
    if(this.noChanges){
			const NoChangesMsg =this.translocoService.translate(
				"no_record_to_save",
				{},
				"corporateManagement"
			);
			this.utilityService.displayErrorSnackbarWithMessage(NoChangesMsg);
			return;
		}
		return this.labItemService.updateLabItem(this.labItemId, payload).pipe(
			tap({
				next: res => {
          this.isSaved = true;
					const successMessage = this.translocoService.translate(
						"lab_item_updated_successfully",
						{},
						"corporateManagement"
					);
					if (!this._nextRoute) this.router.navigateByUrl(`/corporate-management/lab-catalog/lab-item`);

					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.isSaved = false;
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			}),
			map(res => false)
		);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("lab_item", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/lab-catalog"
				},
				{
					label: this.translocoService.selectTranslate("lab_catalog", {}, "breadcrumb"),
					url: "/corporate-management/lab-catalog"
				},
				{
					label: this.translocoService.selectTranslate("lab_item", {}, "breadcrumb"),
					url: "/corporate-management/lab-catalog/lab-item"
				}
			]
		});
	}

	private deletingLabResult() {
		if (!this.isEdit) {
			return;
		}

		if (this.isLabResultTabSwitched) {
			this.labResultTypeDelete();
		} else if (this.labResultBulkDeleteIds?.length) {
			this.labResultBulkDeleteIds.forEach(_id => {
				this.labItemService
					.labResultBulkDelete(_id)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						next: response => {},
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		} else if (this.labResultRecordDeleteIds?.length) {
			this.labResultBulkDeleteIds.forEach(_id => {
				this.labItemService
					.labResultRecordDelete(this.labItemId, _id)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						next: response => {},
						error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
					});
			});
		}
	}

	public get isLabResultTabSwitched() {
		this.selectedResultType = this.labItemFormGroup.controls.result_type.value;
		if (this.selectedResultType !== this.resultType) return true;
		return false;
	}

	private labResultTypeDelete() {
		const params = `result_type=${this.selectedResultType}`;
		this.labItemService.labResultTypeDelete(this.labItemId, params).pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}
}
