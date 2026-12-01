import { finalize, of, switchMap, tap } from "rxjs";

import { Component, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { isArray } from "@shared/functions/utility.functions";
import { RadiologyItemForm, RadiologyItemFormModel } from "@shared/models/forms/corp-radiology-item.form";
import { RadiologyItemPayload } from "@shared/models/payload/corp-radiology-item.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { RadiologyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-catlog-wrapper.service";
import { RadiologyItemWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-item-wrapper.service";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { LabStatusConditionsComponent } from "./lab-status-conditions/lab-status-conditions.component";
import { CatalogRadiologyStateService } from "@shared/services/local-services/state/catalog-radiology-state.service";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { CorpRadiologyItemMedicalCodeList } from "@shared/models/interfaces/http/ICorpRadiologyItem";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
	selector: "app-radiology-item-create",
	templateUrl: "./radiology-item-create.component.html",
	styleUrls: ["./radiology-item-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpRadiologyCatalog" }]
})
export class RadiologyItemCreateComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild("labStatusFrom") labStatusFrom: LabStatusConditionsComponent;

	public radiologyItemFromGroup: FormGroup<RadiologyItemForm>;
	public waitingTimeUnit: AutoCompleteOption<any>[] = [];
	public keyWords: IChipInputs[] = [];
	public radiologyItemId: number;
	public isLoading: boolean = false;
	public updatedByName?: string;
	public updatedAt?: string;
	public disableHistory: boolean = true;
	public disableRequiredForm: boolean = true;
	public isSaved: boolean;
	public icon: string;
	public title: string;
	public description: string;
	public saveButtonIcon: string;
	public nextRoute: string;
  isSaving: boolean;

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private activateRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private radiologyCatalogService: RadiologyCatalogWrapperService,
		private radiologyItemService: RadiologyItemWrapperService,
		private catalogPricingStateService: CatalogPricingStateService,
		private router: Router,
		private formService: FormService,
		private sharedWrapperService: SharedWrapperService,
		private catalogRadiologyStateService: CatalogRadiologyStateService,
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
			this.radiologyItemId = params.id;
		});
		this.setBreadcrumbV2();
		this.getEnumData(EnumTypesApiEnum.TIME_UNIT);
		this.initializeForm();
	}

	get isEdit() {
		return this.radiologyItemId;
	}

	// private fromValueUpdating(){
	//   this.radiologyItemFromGroup.valueChanges.pipe(this.pickUntil()).subscribe(res => {
	//     this.catalogRadiologyStateService.setRadiologyItemFormValue(res as RadiologyItemFormModel);
	//   })

	// }

	public hasChanges(): boolean {
		return this.nextRoute ? !this.radiologyItemFromGroup.dirty : false;
	}

	public saveChanges() {
		return this.onSubmitRadiologyItem(true);
	}

	public get customCondition$() {
		return this.radiologyItemId
			? undefined
			: of(true).pipe(
					switchMap(() =>
						this.nextRoute ===
						`/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.radiologyCatalog}/radiology-item/pricing`
							? of(this.radiologyItemFromGroup.valid)
							: of(true)
					),
					tap(() => {
						if (this.radiologyItemFromGroup.invalid) {
							this.radiologyItemFromGroup.markAllAsTouched();
							this.utilityService.scrollToError();
						}
					})
			  );
	}

	private initializeForm() {
		this.keyWords = [];
		this.radiologyItemFromGroup = this.fb.group<RadiologyItemForm>(new RadiologyItemForm());
		if (this.catalogPricingStateService.currentItemFormDataValue) {
			this.radiologyItemFromGroup.patchValue(this.catalogPricingStateService.currentItemFormDataValue.value);
			this.disableHistory = !this.radiologyItemFromGroup.value.check_history;
			this.catalogPricingStateService.setItemFormData(this.radiologyItemFromGroup);
		} else if (this.radiologyItemId) {
			this.radiologyItemService.getRadiologyItemById(this.radiologyItemId).pipe(this.pickFirstOrUntil()).subscribe({
				next: response => {
					const mappedData = RadiologyItemFormModel.mapFromViewModel(response);
					this.disableHistory = !response.check_history;
					this.radiologyItemFromGroup = this.fb.group<RadiologyItemForm>(new RadiologyItemForm());
					this.disableRequiredForm = !response.required_form_status;
					this.radiologyItemFromGroup.patchValue(mappedData as any);
					this.radiologyItemFromGroup.controls.category.patchValue(response.category);
					const formValue = this.radiologyItemFromGroup.getRawValue();
					this.formService.setInitialFormValue(mappedData);
					if (isArray(response.required_form)) {
						this.labStatusFrom.selectedRequiredForm = [...response.required_form];
						if (response.required_forms_obj) this.setRequiredFrom(response.required_forms_obj);
					}
					if (isArray(response.diagnosis_obj)) {
						this.setDiagnosisCode(response.diagnosis_obj);
					}
					this.updatedAt = response.updated_at;
					this.updatedByName = response.updated_by_name;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
		}
	}

	ngAfterViewInit() {
		if (this.catalogPricingStateService.currentItemFormDataValue) {
			if (
				isArray(this.catalogPricingStateService.currentMedicalCodeList) &&
				this.catalogPricingStateService.currentMedicalCodeList.length != 0
			) {
				this.setDiagnosisCode(this.constructMedicalCodeObject(this.catalogPricingStateService.currentMedicalCodeList));
			}

			if (this.catalogPricingStateService.currentItemFormDataValue.value.required_form_status) {
				this.disableRequiredForm = false;
				this.labStatusFrom.selectedRequiredForm =
					this.catalogPricingStateService.currentItemFormDataValue.value.required_form;
				this.setRequiredFrom(
					this.constructRequiredFormObject(this.catalogPricingStateService.currentItemFormDataValue.value.required_form)
				);
			}
		}
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("radiology_item", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/radiology-catalog"
				},
				{
					label: this.translocoService.selectTranslate("radiology_catalog", {}, "breadcrumb"),
					url: "/corporate-management/radiology-catalog"
				},
				{
					label: this.translocoService.selectTranslate("radiology_item", {}, "breadcrumb"),
					url: "/corporate-management/radiology-catalog/radiology-item"
				}
			]
		});
	}

	public setMedicalCodeList() {
		let medical_code_list: CorpRadiologyItemMedicalCodeList[] = [];
		this.labStatusFrom?.diagnososFromData.forEach((medicalCodeData: any) => {
			if (medicalCodeData.medicalCodeParentId && medicalCodeData.medicalCodeChildId?.length > 0) {
				const medicalCodeList = {
					medical_code_parent_id: medicalCodeData.medicalCodeParentId,
					medical_code_child_id: medicalCodeData.medicalCodeChildId ?? []
				};
				medical_code_list.push(medicalCodeList);
			}
		});

		return medical_code_list;
	}

	public onSubmitRadiologyItem(isReturn: boolean = false) {
		this.radiologyItemFromGroup.markAllAsTouched();
		if (this.radiologyItemFromGroup.invalid) return;
		this.isLoading = true;

		const payload = RadiologyItemPayload.mapFromFormModel(
			this.radiologyItemFromGroup.getRawValue() as RadiologyItemFormModel
		); 
		payload.medical_code_list = this.setMedicalCodeList();
		this.catalogPricingStateService.setMedicalCodeList(payload.medical_code_list);
		if (isReturn) {
			return this.updateRadiologyItem(payload);
		}
		if (!this.radiologyItemId) {
			this.addRadiologyItem();
		} else {
			this.updateRadiologyItem(payload);
		}
	}

	private getEnumData(enum_type: string) {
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
					if (enum_type === "time_unit") this.waitingTimeUnit = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	addRadiologyItem() {
		this.router.navigate([`/corporate-management/radiology-catalog/radiology-item/pricing`]);

		// if (this.catalogPricingStateService.basePricingFormDataValue?.valid) {
		// 	this.radiologyItemService
		// 		.createItem(this.radiologyItemFromGroup, this.catalogPricingStateService.basePricingFormDataValue)
		// 		.pipe(
		// 			this.pickFirstOrUntil(),
		// 			tap({
		// 				next: res => {
		// 					const successMessage = this.translocoService.translate(
		// 						"radiology_item_create_successfully",
		// 						{},
		// 						"corpRadiologyCatalog"
		// 					);

		// 					this.router.navigate(["../../"], {
		// 						relativeTo: this.activateRoute
		// 					});

		// 					this.utilityService.showSnackBarCloseLabel(successMessage);
		// 				},
		// 				error: err => {
		// 					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
		// 				}
		// 			})
		// 		)
		// 		.subscribe();
		// } else {
		// 	this.router.navigate([`/corporate-management/radiology-catalog/radiology-item/pricing`]);
		// }
	}

	private updateRadiologyItem(payload: RadiologyItemPayload) {
		this.radiologyItemService.updateRadiologyItem(this.radiologyItemId, payload).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
        this.isSaved=true;
				const successMessage = this.translocoService.translate(
					"radiology_item_updated_successfully",
					{},
					"corpRadiologyCatalog"
				);
				this.router.navigateByUrl(`/corporate-management/radiology-catalog/radiology-item`);
				this.utilityService.showSnackBarCloseLabel(successMessage);
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}

	private setRequiredFrom(data: any) {
		this.labStatusFrom.requiredFormArray = [...data];
		this.labStatusFrom.requiredFormArray.forEach((data: any) => {
			data.excludeItems = this.labStatusFrom.excludeItems(data.id, this.labStatusFrom.selectedRequiredForm);
		});
	}

	private constructMedicalCodeObject(data: any) {
		let returnData: any = [];
		data.forEach((obj: { medical_code_child_id: any[]; medical_code_parent_id: any }) => {
			obj.medical_code_child_id.forEach((id: any) => {
				const modobj = {
					medical_code_parent_obj: {
						id: obj.medical_code_parent_id
					},
					medical_code_child_obj: {
						id: id
					}
				};

				returnData.push(modobj);
			});
		});
		return returnData;
	}

	private constructRequiredFormObject(data: any) {
		let returnData: any = [];
		data.forEach((id: any) => {
			const obj = {
				id: id
			};

			returnData.push({ ...obj });
		});
		return returnData;
	}

	private setDiagnosisCode(data: any) {
		const parentIds: any[] = [];
		const medcialCodeList: any[] = [];
		data.map((medcialCode: any) => {
			this.labStatusFrom.selectedMedicalParentIds.push(medcialCode.medical_code_parent_obj.id);
		});
		data.map((medcialCode: any) => {
			if (!parentIds.includes(medcialCode.medical_code_parent_obj.id)) {
				parentIds.push(medcialCode.medical_code_parent_obj.id);
				medcialCodeList.push({
					medicalCodeParentId: medcialCode.medical_code_parent_obj.id,
					medicalCodeChildId: [],
					selectedParentId: medcialCode.medical_code_parent_obj.id,
					excludeItems: this.labStatusFrom.excludeItems(
						medcialCode.medical_code_parent_obj.id,
						this.labStatusFrom.selectedMedicalParentIds
					),
					medicalCodeChild: {
						page_no: 1,
						page_size: 15,
						child: true,
						master_code_id: medcialCode.medical_code_parent_obj.id,
						search_in: "code_id",
						is_active: 1
					}
				});
			}
			let index = parentIds.indexOf(medcialCode.medical_code_parent_obj.id);
			if (index >= 0) {
				medcialCodeList[index].medicalCodeChildId.push(medcialCode.medical_code_child_obj.id);
			}
		});
		this.labStatusFrom.medicalCodeArray = [...medcialCodeList];
		this.labStatusFrom.diagnososFromData = [...medcialCodeList];
		this.labStatusFrom.medcialCodeDroDown?.loadDataFromServerV2();
	}

	override ngOnDestroy(): void {
		this.catalogPricingStateService.setItemFormData(this.radiologyItemFromGroup);
		this.catalogPricingStateService.setMedicalCodeList(this.setMedicalCodeList());
		super.ngOnDestroy();
	}
}
