import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";

import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { PharmacyItemDuplicateFormComponent } from "../pharmacy-item-duplicate-form/pharmacy-item-duplicate-form.component";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { finalize, of, switchMap, tap } from "rxjs";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { FormService } from "@shared/services/global-services/base/form.service";
import {
	CorpPharmacyItemForm,
	CorpPharmacyItemFormModal,
	PrescriptionConditionForm,
	PrescriptionConditionFormModel
} from "@shared/models/forms/corp-pharmacy-item.form";
import { CorpPharmacyItemPayload } from "@shared/models/payload/corp-pharmacy-item.payload";

import { BaseComponent } from "@shared/components/base/base.component";
import { IPrescription } from "@shared/models/interfaces/http/ICorpPharmacyItem";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { ConfirmationGuard, IConfirmationGuard } from "@shared/guards/confirmation.guard";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { formatLocalDateTime } from "@shared/functions";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

@Component({
	selector: "app-pharmacy-item-create",
	templateUrl: "./pharmacy-item-create.component.html",
	styleUrls: ["./pharmacy-item-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class PharmacyItemCreateComponent extends BaseComponent implements OnInit, OnDestroy, IConfirmationGuard {
	public pharmacyItemFromGroup: FormGroup<CorpPharmacyItemForm>;
	public pharmacyId: number = 0;
	public isLoading: boolean = false;
	public disableHistory: boolean = true;
	public disableChild: boolean = true;
	public disablePregnancyAlertMessage: boolean = true;
	public disableSexRadio: boolean = true;
	public showHadFields: boolean;
	public dueFormName: string;
	public showDueFields: boolean;
	public itemPermissionId: number;
	public isPermissionLoading: boolean = true;

	public sexRadioData: IRadio[] = [
		{
			value: 0,
			description: "male",
			label: "Male",
			thaiLabel: "ชาย"
		},
		{
			value: 1,
			description: "female",
			label: "Female",
			thaiLabel: "หญิง"
		}
	];

	public keyWords: IChipInputs[] = [];
	updatedAt?: string = "";
	updatedByName?: string = "";
	public opdTemplateObjItems: IPrescription;
	public ipdTemplateObjItems: IPrescription;
	public isDuplicateCreate: boolean = false;
	public isSaved: boolean;
	public icon: string;
	public title: string;
	public description: string;
	public saveButtonIcon: string;

	private _nextRoute: string | undefined;

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private utilityService: UtilityService,
		private activatedRoute: ActivatedRoute,
		private breadcrumpV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private formService: FormService,
		private corpPharmacyItemService: CorpPharmacyItemWrapperService,
		private catalogPricingStateService: CatalogPricingStateService,
		private _confirmationGuard: ConfirmationGuard
	) {
		super();

		this._confirmationGuard.component = this;

		this.router.events.pipe(this.pickUntil()).subscribe(res => {
			if (res instanceof NavigationStart) this._nextRoute = res.url;
		});

		this.activatedRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (!isNaN(params.id)) this.pharmacyId = params.id;
		});
	}

	public get customCondition$() {
		return this.pharmacyId
			? undefined
			: of(true).pipe(
					switchMap(() =>
						this._nextRoute ===
						`/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.pharmacyCatalog}/pharmacy-item/${this.pharmacyId}/pricing`
							? of(this.pharmacyItemFromGroup.valid)
							: of(true)
					),
					tap(() => {
						if (this.pharmacyItemFromGroup.invalid && this.pharmacyId === 0) {
							this.pharmacyItemFromGroup.markAllAsTouched();
							this.utilityService.scrollToError();
						}
					})
			  );
	}

	public hasChanges(): boolean {
		if (!this.pharmacyItemFromGroup.touched) {
			return true;
		}

		return this._nextRoute ? !this.pharmacyItemFromGroup.dirty : false;
	}

	public saveChanges(): void {
		this.onSubmitPharmacyItem();
	}

	ngOnInit(): void {
		this.setBreadcrumbV2();
		this.pharmacyItemFromGroup = this.fb.group<CorpPharmacyItemForm>(new CorpPharmacyItemForm());

		if (this.router.url.includes("duplicate-create")) {
			this.isDuplicateCreate = true;
		}
		this.initializeForm();

		this.pharmacyItemFromGroup.controls.permission_control.valueChanges.pipe(this.formControlChangePickUntil()).subscribe(res => {
			this.catalogPricingStateService.setItemFormData(this.pharmacyItemFromGroup);
		});
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();

		this.catalogPricingStateService.setItemFormData(this.pharmacyItemFromGroup);
	}

	onSubmitPharmacyItem() {
		this.pharmacyItemFromGroup.markAllAsTouched();
		if (this.pharmacyItemFromGroup.invalid) {
			this.utilityService.scrollToError();
			return;
		}

		if (this.isDuplicateCreate) {
			this.pharmacyItemFromGroup.controls.prescription_templates.controls.id.patchValue(null);
			this.pharmacyItemFromGroup.controls.prescription_templates.controls.opd_prescription.controls.id.patchValue(null);
			this.pharmacyItemFromGroup.controls.prescription_templates.controls.opd_prescription.controls.pharmacy_intake_options.controls.id.patchValue(
				null
			);
			this.pharmacyItemFromGroup.controls.prescription_templates.controls.ipd_prescription.controls.id.patchValue(null);
			this.pharmacyItemFromGroup.controls.prescription_templates.controls.ipd_prescription.controls.pharmacy_intake_options.controls.id.patchValue(
				null
			);
		}
		const payload = CorpPharmacyItemPayload.mapFromFormModel(
			this.pharmacyItemFromGroup.getRawValue() as CorpPharmacyItemFormModal
		);
		if (!this.isEdit) {
			this.addPharmacyItem(payload);
		} else {
			this.isLoading = true;
			this.updatePharmacyItem(payload);
		}
	}

	private initializeForm() {
		this.pharmacyItemFromGroup = this.fb.group<CorpPharmacyItemForm>(new CorpPharmacyItemForm());
		if (this.isEdit || this.isDuplicateCreate) {
			this.isLoading = true;
			this.corpPharmacyItemService
				.getPharmacyItemById(Number(this.pharmacyId))
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: response => {
						const mappedData = CorpPharmacyItemFormModal.mapFromViewModel(response);
						this.opdTemplateObjItems = mappedData.prescription_templates.opd_prescription;
						this.ipdTemplateObjItems = mappedData.prescription_templates.ipd_prescription;
						this.showHadFields = response.had_status === "Y" ? true : false;
						this.showDueFields = response.due_status === "Y" ? true : false;
						this.dueFormName = response.due_form_name;
						this.disableHistory = !response.check_history;

						this.pharmacyItemFromGroup.patchValue(mappedData);

						if (this.isDuplicateCreate) {
							this.pharmacyItemFromGroup.controls.item_id.patchValue(null);
							this.pharmacyItemFromGroup.controls.item_name.patchValue(null);
						}

						mappedData.prescription_templates.opd_prescription.prescription_conditions?.map(row => {
							const opdMappedData = PrescriptionConditionFormModel.mapFromViewModel(row);

							let formData = this.fb.group<PrescriptionConditionForm>(new PrescriptionConditionForm());

							formData.patchValue(opdMappedData);

							this.pharmacyItemFromGroup.controls.prescription_templates.controls.opd_prescription.controls.prescription_conditions.push(
								formData
							);
						});

						mappedData.prescription_templates.ipd_prescription.prescription_conditions?.map(row => {
							const ipdMappedData = PrescriptionConditionFormModel.mapFromViewModel(row);

							let formData = this.fb.group<PrescriptionConditionForm>(new PrescriptionConditionForm());

							formData.patchValue(ipdMappedData);

							this.pharmacyItemFromGroup.controls.prescription_templates.controls.ipd_prescription.controls.prescription_conditions.push(
								formData
							);
						});

						this.formService.setInitialFormValue(this.pharmacyItemFromGroup.getRawValue());
						this.updatedAt = response.updated_at 
						this.updatedByName = response.updated_by_name;
						this.catalogPricingStateService.setItemFormData(this.pharmacyItemFromGroup);
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		} else {
			if (this.catalogPricingStateService.currentItemFormDataValue) {
				this.pharmacyItemFromGroup.patchValue(this.catalogPricingStateService.currentItemFormDataValue.value);
			}
			this.catalogPricingStateService.setItemFormData(this.pharmacyItemFromGroup);
			this.isPermissionLoading = false;
		}
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("pharmacy_item", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/pharmacy-catalog"
				},
				{
					label: this.translocoService.selectTranslate("pharmacy_catalog", {}, "breadcrumb"),
					url: "/corporate-management/pharmacy-catalog"
				},
				{
					label: this.translocoService.selectTranslate("pharmacy_item", {}, "breadcrumb"),
					url: "/corporate-management/pharmacy-catalog/pharmacy-item"
				}
			]
		});
	}

	public openDuplicateItemModal() {
		this.matDialog
			.open(PharmacyItemDuplicateFormComponent, {
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				panelClass: "pharmacy-item-duplicate-panel",
				data: {
					id: this.pharmacyId
				}
			})
			.afterClosed()
      .pipe(this.pickFirstOrUntil())
			.subscribe(result => {});
	}

	addPharmacyItem(payload: CorpPharmacyItemPayload) {
		this.router.navigate([`/corporate-management/pharmacy-catalog/pharmacy-item/0/pricing`]);

		// if (this.catalogPricingStateService.basePricingFormDataValue?.valid) {
		// 	this.corpPharmacyItemService
		// 		.createItem(this.pharmacyItemFromGroup, this.catalogPricingStateService.basePricingFormDataValue)
		// 		.pipe(
		// 			this.pickFirstOrUntil(),
		// 			tap({
		// 				next: res => {
		// 					const successMessage = this.translocoService.translate(
		// 						"drug_item_created_successfully",
		// 						{},
		// 						"corpPharmacyCatalog"
		// 					);

		// 					this.utilityService.showSnackBarCloseLabel(successMessage);
		// 				},
		// 				error: err => {
		// 					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
		// 				}
		// 			})
		// 		)
		// 		.subscribe();
		// } else {
		// 	this.router.navigate([`/corporate-management/pharmacy-catalog/pharmacy-item/0/pricing`]);
		// }
	}

	updatePharmacyItem(payload: CorpPharmacyItemPayload) {
		this.corpPharmacyItemService
			.updatePharmacyItem(this.pharmacyId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate(
						"drug_item_updated_successfully",
						{},
						"corpPharmacyCatalog"
					);
					if (!this._nextRoute) this.router.navigateByUrl(`/corporate-management/pharmacy-catalog/pharmacy-item`);

					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	get isEdit() {
		return this.pharmacyId && !this.isDuplicateCreate ? true : false;
	}
}
