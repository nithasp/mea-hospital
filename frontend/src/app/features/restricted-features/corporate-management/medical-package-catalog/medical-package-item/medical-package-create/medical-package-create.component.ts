import { Component, OnInit, SimpleChanges, ViewChild, Input, ChangeDetectorRef, OnDestroy } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { formatDate } from "@shared/functions";
import {
	CorpMedicalPackageItemForm,
	CorpMedicalPackageItemFormModel
} from "@shared/models/forms/corp-medical-package-item.form";
import {
	PatientOrderCustomForm,
	PatientOrderCustomFormGroupModel
} from "@shared/models/forms/patient-order-custom.form";
import {
	PatientOrderLabForm,
	PatientOrderLabFormModel,
	PatientOrderLabOrderForm,
	PatientOrderLabOrderFormModel
} from "@shared/models/forms/patient-order-lab.form";
import {
	PatientOrderMedicationForm,
	PatientOrderMedicationFormModel,
	PatientOrderMedicationOrderForm
} from "@shared/models/forms/patient-order-medication.form";
import {
	PatientOrderNutritionFormGroup,
	PatientOrderNutritionFormGroupModel
} from "@shared/models/forms/patient-order-nutrition.form";
import {
	PatientOrderProcedureForm,
	PatientOrderProcedureFormModel
} from "@shared/models/forms/patient-order-procedure.form";
import {
	PatientOrderRadiologyForm,
	PatientOrderRadiologyFormModel
} from "@shared/models/forms/patient-order-radiology.form";
import { PatientOrderSupplyForm, PatientOrderSupplyFormModel } from "@shared/models/forms/patient-order-supply.form";
import { PatientOrderForm } from "@shared/models/forms/patient-order.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CatalogMasterStateService } from "@shared/services/local-services/state/catalog-master-state.service";
import { CatalogMedicalPackageStateService } from "@shared/services/local-services/state/catalog-medical-package-state.service";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { CorpMedicalPackageItemWrapperService } from "@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipInputs, IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { Subject, finalize, of, switchMap, tap } from "rxjs";
import { PatientOrderCreateComponent } from "src/app/features/restricted-features/opd/opd-patient-info/patient-order/patient-order-create/patient-order-create.component";

@Component({
	selector: "app-medical-package-create",
	templateUrl: "./medical-package-create.component.html",
	styleUrl: "./medical-package-create.component.scss"
})
export class MedicalPackageCreateComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild("patientOrderCreateComp") patientOrderCreateComp: PatientOrderCreateComponent;

	public patientOrderForm: FormGroup<PatientOrderForm>;
	public formState$: Subject<{ isReset?: boolean; isUpdate?: boolean }>;
	public resetPreOrderValue: { formReset: boolean };
	public keyWords: IChipInputs[] = [];
	public severityList: IChipSet[] = [];
	public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	public masterTypes: IPageableData<IMasterData>;
	public staffTypes: IMasterData | undefined;
	public reOrderList: any;
	public blockOrderMedication: boolean;
	public medicationOrderConfirmationList: string[] = [];
	public selectedCatalogs: IChipSet[] = [];
	public catalogChips: IChipSet[];
	public placedOrdersList: any[] = [];
	public resetPreOrderForm: boolean = false;
	public mode: "add" | "edit" = "add";
	public visitOrderType: "OPD" | "IPD" = "OPD";
	public packageItemId: number;
	public isLoading: boolean = false;
	public updatedAt: string;
	public updatedByName: string;
	public medicalPacakgeItemGroup: FormGroup<CorpMedicalPackageItemForm>;
	public nextRoute: string;
	public actualPrice: boolean = true;
	public medical_package_item_id!: number;
	public masterPacakgeCreated: boolean = false;
	public disableNotificationOrder: any = true;
	public isSaved: boolean = false;
	constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		public fb: FormBuilder,
		private translocoService: TranslocoService,
		private staffWrapperService: StaffWrapperService,
		private masterDataService: MasterDataService,
		private sharedWrapperService: SharedWrapperService,
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private catalogMedicalPackageStateService: CatalogMedicalPackageStateService,
		private catalogPricingStateService: CatalogPricingStateService,
		private corpMedicalPacakgeWrapperService: CorpMedicalPackageItemWrapperService,
		private catalogMasterStateService: CatalogMasterStateService,
    private _catalogMedicalPackageStateService: CatalogMedicalPackageStateService
	) {
		super();
		this.router.events.pipe(this.pickUntil()).subscribe(res => {
			if (res instanceof NavigationStart) this.nextRoute = res.url;
		});
	}

	ngOnInit(): void {
		this.catalogMedicalPackageStateService._isCustomPrice$.pipe(this.pickFirstOrUntil()).subscribe(isCustom => {
			this.actualPrice = isCustom;
		});
		this.activateRoute.params?.pipe(this.pickUntil()).subscribe((params: any) => {
			if (params.id) this.packageItemId = params.id;
		});
		this.mode = this.packageItemId ? "edit" : "add";
		this.patientOrderForm = this.fb.group(new PatientOrderForm());
		this.getSeverityList();
		this.getOutlets();
		this.getMasterTypes();
		this.getStaffTypes();
		this.catalogChips = [
			{ id: "medication", value: "Medication", iconPrefix: "capsule-pill" },
			{ id: "radiology", value: "Radiology", iconPrefix: "x-ray-symbol" },
			{ id: "lab", value: "Lab", iconPrefix: "erlenmeyer-flask" },
			{ id: "procedure_service", value: "Procedure & Service", iconPrefix: "injection" },
			{ id: "supply", value: "Supply", iconPrefix: "supply" },
			{ id: "custom", value: "Custom", iconPrefix: "custom" }
		];
		// this.formState$.pipe(this.pickUntil()).subscribe((res)=> {
		//   if(res?.isUpdate) {
		//     this.setSelectedCatalogs();
		//   };
		// })
		this.patientOrderForm = this.fb.group(new PatientOrderForm());
		this.medicalPacakgeItemGroup = this.fb.group<CorpMedicalPackageItemForm>(new CorpMedicalPackageItemForm());
		if (this.catalogMedicalPackageStateService.currentMedicalPackageItemFormData$) {
			this.medicalPacakgeItemGroup.patchValue(this.catalogPricingStateService.currentItemFormDataValue?.value);
			this.catalogPricingStateService.setItemFormData(this.medicalPacakgeItemGroup);
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.initializeForm();
		}, TABLE_LOAD_DELAY);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["resetPreOrderValue"]?.previousValue !== changes["resetPreOrderValue"]?.currentValue) {
			this.resetPreOrderForm = this.resetPreOrderValue.formReset;
		}

		setTimeout(() => {
			this.resetPreOrderForm = false;
		}, 500);
	}

	private initializeForm() {
		if (this.packageItemId) {
			this.keyWords = [];
			this.isLoading = true;
			this.corpMedicalPacakgeWrapperService
				.getMedicalPackageItemById(Number(this.packageItemId))
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: response => {
						this.updatedAt = response.updated_at ?? "";
						this.updatedByName = response.updated_by_name ?? "";
						if (response.search_keyword.length > 0) {
							response.search_keyword.forEach((keywords: string) => {
								if (keywords) {
									this.keyWords.push({
										id: keywords,
										value: keywords
									});
								}
							});
						}
						const mappedData = CorpMedicalPackageItemFormModel.mapFromViewModel(response);
						//console.log("medicalPackageItems", response.medical_package_items);
            const customPrice = mappedData.is_custom === 2
            this._catalogMedicalPackageStateService.setIsCustomPricing(customPrice)
						this.patchPatientOrderForm(response.medical_package_items);
						const medicalPacakgeItems = response?.medical_package_items as any;
						this.medical_package_item_id = medicalPacakgeItems[0]?.id;
						this.medicalPacakgeItemGroup.patchValue(mappedData);
						this.setSelectedCatalogs();
						this.disableNotificationOrder = !response.order_notification_status;
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			if (this.catalogMasterStateService.currentItemFormData) {
				this.patientOrderForm.patchValue(this.catalogMasterStateService.currentItemFormData.value);
				const medicalPackageItem = this.catalogMasterStateService.currentItemFormData.value;
        const customPrice = medicalPackageItem.is_custom === 2
            this._catalogMedicalPackageStateService.setIsCustomPricing(customPrice)
				if (medicalPackageItem?.lab.items.length > 0) {
					medicalPackageItem.lab.items.map((item: any) => {
						const newFB = this.fb.group(new PatientOrderLabForm());
						newFB.patchValue(item);
						this.patientOrderForm.controls.lab.controls.items.push(newFB);
					});
				}

				if (medicalPackageItem?.radiology.items.length > 0) {
					medicalPackageItem.radiology.items.map((item: any) => {
						const newFB = this.fb.group(new PatientOrderRadiologyForm());
						newFB.patchValue(item);
						this.patientOrderForm.controls.radiology.controls.items.push(newFB);
					});
				}

				if (medicalPackageItem?.medication.items.length > 0) {
					medicalPackageItem.medication.items.map((item: any) => {
						const newFB = this.fb.group(new PatientOrderMedicationForm());
						newFB.patchValue(item);
						this.patientOrderForm.controls.medication.controls.items.push(newFB);
						console.log(this.patientOrderForm.controls.medication.controls.items.value);
					});
				}

				if (medicalPackageItem?.procedure.items.length > 0) {
					medicalPackageItem.procedure.items.map((item: any) => {
						const newFB = this.fb.group(new PatientOrderProcedureForm());
						newFB.patchValue(item);
						this.patientOrderForm.controls.procedure.controls.items.push(newFB);
					});
				}

				if (medicalPackageItem?.supply.items.length > 0) {
					medicalPackageItem.supply.items.map((item: any) => {
						const newFB = this.fb.group(new PatientOrderSupplyForm());
						newFB.patchValue(item);
						this.patientOrderForm.controls.supply.controls.items.push(newFB);
					});
				}

				if (medicalPackageItem?.nutrition.items.length > 0) {
					medicalPackageItem.nutrition.items.map((item: any) => {
						const newFB = this.fb.group(new PatientOrderNutritionFormGroup());
						newFB.patchValue(item);
						this.patientOrderForm.controls.nutrition.controls.items.push(newFB);
					});
				}

				if (medicalPackageItem?.custom.items.length > 0) {
					medicalPackageItem.custom.items.map((item: any) => {
						const newFB = this.fb.group(new PatientOrderCustomForm());
						const mappedData = PatientOrderCustomFormGroupModel.mapFromViewModel(item);
						newFB.patchValue(mappedData);
						this.patientOrderForm.controls.custom.controls.items.push(newFB);
					});
				}

				this.setSelectedCatalogs();
			}
			if (this.catalogPricingStateService.currentItemFormDataValue) {
				this.medicalPacakgeItemGroup.patchValue(this.catalogPricingStateService.currentItemFormDataValue.value);
				this.catalogPricingStateService.setItemFormData(this.medicalPacakgeItemGroup);
			}
		}
	}

	public blockingOrder(eventData: boolean) {
		this.blockOrderMedication = eventData;
	}

	public medicationOrderConfirmation(testList: string[]) {
		this.medicationOrderConfirmationList = [...testList];
	}

	public setSelectedCatalog(event: IChipSet[]) {
		this.selectedCatalogs = [...event];
	}

	public getSeverityList() {
		this.sharedWrapperService
			.getSeverityChipSet({
				severity_module: "Radiology"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.severityList = response ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public getOutlets() {
		this.patientOrderWrapperService
			.getOutletAutoCompeleteOptions({
				page_no: 1,
				page_size: 100,
				is_active: 1,
				sort_as: "desc",
				sort_on: "updated_at"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => (this.outletsList = res?.content ?? []),
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getMasterTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.masterTypes = response;
				}
			});
	}

	private getStaffTypes() {
		this.staffWrapperService
			.getStaffType(true, StaffTypeEnum.NURSE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.staffTypes = response;
				}
			});
	}

	private setSelectedCatalogs() {
		if (this.patientOrderCreateComp) {
			this.patientOrderCreateComp.catalogChips.forEach(row => {
				if (row.id === "radiology" && this.patientOrderForm.controls.radiology.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
					row.isClicked = true;
				}

				if (row.id === "lab" && this.patientOrderForm.controls.lab.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
					row.isClicked = true;
				}

				if (row.id === "supply" && this.patientOrderForm.controls.supply.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
					row.isClicked = true;
				}

				if (row.id === "procedure_service" && this.patientOrderForm.controls.procedure.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
					row.isClicked = true;
				}

				if (row.id === "medication" && this.patientOrderForm.controls.medication.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
					row.isClicked = true;
				}

				if (row.id === "nutrition" && this.patientOrderForm.controls.nutrition.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
					row.isClicked = true;
				}
				if (row.id === "custom" && this.patientOrderForm.controls.custom.controls.items.length) {
					this.patientOrderCreateComp.catalogClicked(row);
					row.isClicked = true;
				}
			});
		}
	}

	get totalOrderCount(): number {
		const patientOrderFormValues = this.patientOrderForm?.getRawValue();

		return (
			(patientOrderFormValues?.radiology?.items?.length ?? 0) +
			(patientOrderFormValues?.lab?.items?.length ?? 0) +
			(patientOrderFormValues?.procedure?.items?.length ?? 0) +
			(patientOrderFormValues?.supply?.items?.length ?? 0) +
			(patientOrderFormValues?.medication?.items?.length ?? 0) +
			(patientOrderFormValues?.nutrition?.items?.length ?? 0)
		);
	}

	public onSubmitMedicalPackageItem(isReturn: boolean = false) {
    this.isSaved = false;
		if (!this.actualPrice && !this.packageItemId) {
      this.medicalPacakgeItemGroup.markAllAsTouched();
      this.patientOrderForm.markAllAsTouched();
      if(this.medicalPacakgeItemGroup.invalid || this.patientOrderForm.invalid){
        this.utilityService.scrollToError();
        return
      }
			this.router.navigate([
				`/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.medicalPackageCatalog}/package-item/pricing`
			]);
			return;
		}

		this.medicalPacakgeItemGroup.markAllAsTouched();
		if (this.medicalPacakgeItemGroup.invalid) return;

		const payload = this.medicalPacakgeItemGroup.getRawValue() as any;
		this.isLoading = true;

		const patientOrderFormValues = this.patientOrderForm?.getRawValue();
		const mapItems = (
			items: any[],
			idKey: string,
			quantityKey: string,
			priceKey: string,
			itemTypeKey: string,
			itemId: string
		) => {
			return items.map(item => {
				console.log(item[quantityKey]);
				const mappedObj = {
					[idKey]: item[itemId],
					package_quantity: item[quantityKey] ?? 1,
					price: item[priceKey],
					order_type: idKey.charAt(0).toUpperCase() + idKey.slice(1),
					id: item.id,
          unit: item.unit
				};
      
				if (!item.id) {
					delete mappedObj.id;
				}
				return mappedObj;
			});
		};

		const medical_package_items = [
			{
				id: this.medical_package_item_id ?? null,
				lab: mapItems(
					patientOrderFormValues?.lab?.items || [],
					"lab",
					"lab_item_quantity",
					"lab_item_unit_price",
					"lab_item_type",
					"lab_item_id"
				),
				radiology: mapItems(
					patientOrderFormValues?.radiology?.items || [],
					"radiology",
					"radiology_item_quantity",
					"radiology_item_unit_price",
					"radiology_item_type",
					"radiology_id"
				),
				service: mapItems(
					patientOrderFormValues?.procedure?.items || [],
					"service",
					"item_quantity",
					"price",
					"procedure_item_type",
					"procedure_id",
				),
				supply: mapItems(
					patientOrderFormValues?.supply?.items || [],
					"supply",
					"supply_quantity",
					"supply_item_price",
					"supply_item_type",
					"supply_master"
				),
				nutrition: mapItems(
					patientOrderFormValues?.nutrition?.items || [],
					"nutrition_item_id",
					"quantity",
					"nutrition_unit_price",
					"nutrition_item_type",
					"lab_item_id"
				),
				medications: mapItems(
					patientOrderFormValues?.medication?.items || [],
					"medication",
					"medication_item_quantity",
					"medication_item_price",
					"medication_item_type",
					"drug_item_id"
				),
				custom: (patientOrderFormValues?.custom?.items || []).map(item => ({
					custom: item?.item_id,
					package_quantity: null,
					unit: null,
					price: null,
					order_type: "Custom"
				}))
			}
		];
		payload["medical_package_items"] = medical_package_items;
		payload.active_date = payload?.active_date ? formatDate(payload?.active_date as string, "DD-MM-YYYY") : null;
		payload.is_custom = payload?.is_custom === 1 ? true : false;
		if (payload.search_keyword.length > 0) {
			payload.search_keyword = payload.search_keyword.toString();
		}
		payload.order_notification_status = payload.order_notification_status ? 1 : 0;
		payload.check_history_status = payload.check_history_status ? 1 : 0;
		if (payload?.check_history_unit?.id) {
			payload.check_history_unit = payload.check_history_unit?.id;
		}
		//console.log(payload);
		this.updateMedicalPackageItem(payload);
	}

	public addMedicaPackageItem() {
		if (this.packageItemId) {
			this.router.navigate([
				`/corporate-management/medical-package-catalog/package-item/pricing/${this.packageItemId}`
			]);
		} else {
			this.router.navigate([`/corporate-management/medical-package-catalog/package-item/pricing`]);
		}
	}

	public updateMedicalPackageItem(payload: any) {
		this.corpMedicalPacakgeWrapperService
			.updateMedicalPackageItem(this.packageItemId, payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.masterPacakgeCreated = true;
					const successMessage = this.translocoService.translate(
						"medical_package_item_updated_successfully",
						{},
						"corpMedicalPackageCatalog"
					);
          this.isSaved = true;
					this.router.navigateByUrl(`/corporate-management/medical-package-catalog/package-item`);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public hasChanges(): boolean {
		return this.nextRoute ? !this.medicalPacakgeItemGroup.dirty : false;
	}

	public saveChanges() {
		return this.onSubmitMedicalPackageItem(true);
	}

	public get customCondition$() {
		return this.packageItemId
			? undefined
			: of(true).pipe(
					switchMap(() =>
						this.nextRoute ===
						`/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.medicalPackageCatalog}/package-item/pricing`
							? of(this.medicalPacakgeItemGroup.valid)
							: of(true)
					),
					tap(() => {
						if (this.medicalPacakgeItemGroup.invalid) {
							this.medicalPacakgeItemGroup.markAllAsTouched();
							this.utilityService.scrollToError();
						}
					})
			  );
	}

	private patchPatientOrderForm(medicalPackageItems: any) {
		if (medicalPackageItems && medicalPackageItems.length > 0) {
			medicalPackageItems.forEach(
				(medicalPackageItem: {
					lab: any[];
					radiology: any[];
					medication: any[];
					service: any[];
					supply: any[];
					nutrition: any[];
					custom: any[];
				}) => {
					this.patientOrderForm.patchValue({
						order_no: null,
						patient_id: null,
						patient_uuid: null,
						doctor_id: null,
						doctor_uuid: null,
						visit_id: null,
						visit_uuid: null,
						department_id: null,
						department_uuid: null,
						patient_type: null,
						order_status: null,
						order_date: null,
						is_active: 1,
						hospital_uuid: null,
						organization_uuid: null,
						orderType: null
					});

					this.patchItems("lab", medicalPackageItem.lab, this.createLabItemGroup);
					this.patchItems("radiology", medicalPackageItem.radiology, this.createRadiologyItemGroup);
					this.patchItems("medication", medicalPackageItem.medication, this.createMedicationItemGroup);
					this.patchItems("procedure", medicalPackageItem.service, this.createProcedureItemGroup);
					this.patchItems("supply", medicalPackageItem.supply, this.createSupplyItemGroup);
					this.patchItems("nutrition", medicalPackageItem.nutrition, this.createNutritionItemGroup);
					this.patchItems("custom", medicalPackageItem.custom, this.createCustomItemGroup);
				}
			);
		}

		console.log("Updated patientOrderForm:", this.patientOrderForm);
	}

	private patchItems(section: string, items: any[], createItemGroup: (item: any) => FormGroup) {
		if (section === "radiology") {
			console.log(items);
		}
		const itemsArray = (this.patientOrderForm.get(section) as FormGroup).get("items") as FormArray;

		itemsArray.clear();

		if (items && items.length > 0) {
			items.forEach((item: any) => {
				const itemGroup = createItemGroup(item);
				itemsArray.push(itemGroup);
			});
		}
	}

	private createLabItemGroup(item: any): FormGroup {
		return new FormGroup({
			lab_item_id: new FormControl(item?.lab?.id || null),
			test_name: new FormControl(item.test_name || null),
			quantity: new FormControl(item.quantity || null),
			price: new FormControl(item.price || null),
			created_by: new FormControl(item.created_by || null),
			radiology_item_id: new FormControl(item.test_name || null),
			lab_item_quantity: new FormControl(item.package_quantity || null),
			total_quantity: new FormControl(item.package_quantity || null),
			lab_item_unit_price: new FormControl(item.price || null),
			id: new FormControl(item.id || null),
      unit: new FormControl(item?.lab?.unit_english || null),
		});
	}

	private createRadiologyItemGroup(item: any): FormGroup {
		return new FormGroup({
			radiology_id: new FormControl(item.radiology.id || null),
			imaging_type: new FormControl(item.imaging_type || null),
			quantity: new FormControl(item.package_quantity || null),
			price: new FormControl(item.price || null),
			value: new FormControl(item.radiology.item_name_english || null),
			created_by: new FormControl(item.created_by || null),
			radiology_item_quantity: new FormControl(item.package_quantity || null),
			total_quantity: new FormControl(item.package_quantity || null),
			radiology_item_unit_price: new FormControl(item.price || null),
			id: new FormControl(item.id || null),
      unit: new FormControl(item.radiology.unit_english || null),
		});
	}

	private createMedicationItemGroup(item: any): FormGroup {
		return new FormGroup({
			id: new FormControl(item.id || null),
			medication_item_quantity: new FormControl(item.package_quantity || null),
			medication_item_price: new FormControl(item.price || null),
			unit: new FormControl(item.pharmacy_drug.maximum_dispensing_unit || null),
			order_type: new FormControl(item.order_type || null),
			drug_item_id: new FormControl(item.pharmacy_drug?.id || null),
			prescription_item: new FormGroup({
				medication_item_quantity: new FormControl(
					item.pharmacy_drug?.prescription_templates?.medication_item_quantity || item.package_quantity || []
				)
			}),
			created_by: new FormControl(item.created_by || null),
			medication_quantity: new FormControl(item.package_quantity || null),
			total_quantity: new FormControl(item.package_quantity || null),
			price: new FormControl(item.price || null)
		});
	}

	private createProcedureItemGroup(item: any): FormGroup {
		return new FormGroup({
			procedure_id: new FormControl(item.service.id || null),
			procedure_name: new FormControl(item.service.procedure_name || null),
			quantity: new FormControl(item.package_quantity || null),
			price: new FormControl(item.price || null),
			created_by: new FormControl(item.created_by || null),
			procedure_item_price: new FormControl(item.price || null),
			item_quantity: new FormControl(item.package_quantity || null),
			id: new FormControl(item.id || null),
      unit: new FormControl(item.service.unit_english || null),
		});
	}

	private createSupplyItemGroup(item: any): FormGroup {
		return new FormGroup({
			id: new FormControl(item.id || null),
			supply_master: new FormControl(item.supply?.id || null),
			supply_type: new FormControl(item.supply?.supply_type || null),
			supply_quantity: new FormControl(item.package_quantity || null),
			price: new FormControl(item.price || null),
			created_by: new FormControl(item.created_by || null),
			supply_quantity_name: new FormControl(item?.supply?.sub_category),
			supply_item_price: new FormControl(item.price || null),
      unit: new FormControl(item.supply.dispensing_unit_english || null),
		});
	}

	private createNutritionItemGroup(item: any): FormGroup {
		return new FormGroup({
			id: new FormControl(item.id || null),
			nutrition_name: new FormControl(item.nutrition_name || null),
			quantity: new FormControl(item.quantity || null),
			price: new FormControl(item.price || null),
			created_by: new FormControl(item.created_by || null)
		});
	}

	private createCustomItemGroup(item: any): FormGroup {
		return new FormGroup({
			id: new FormControl(item.id || null),
			custom_description: new FormControl(item.custom_description || null),
			quantity: new FormControl(item.quantity || null),
			price: new FormControl(item.price || null),
			created_by: new FormControl(item.created_by || null)
		});
	}

	override ngOnDestroy(): void {
		this.catalogPricingStateService.setItemFormData(this.medicalPacakgeItemGroup);
		this.catalogMasterStateService.setItemFormData(this.patientOrderForm);
		//  this.catalogPricingStateService.setMedicalCodeList(this.setMedicalCodeList());
		super.ngOnDestroy();
	}
}

interface ILabItem {
	lab: string;
	package_quantity: number;
	unit: number;
	price: number;
}
interface IRadiologyItem {
	radiology: string;
	package_quantity: number;
	unit: number;
	price: number;
}
interface IServiceItem {
	service: string;
	package_quantity: number;
	unit: number;
	price: number;
}
interface ISupplyItem {
	supply: string;
	package_quantity: number;
	unit: number;
	price: number;
}

interface IMedicationsItem {
	medications: string;
	package_quantity: number;
	unit: number;
	price: number;
}

interface ICustomItem {
	custom: string;
	package_quantity: number;
	unit: number;
	price: number;
}
