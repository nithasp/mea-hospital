import { finalize, forkJoin } from "rxjs";

import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Input,
	OnChanges,
	OnInit,
	signal,
	SimpleChanges,
	WritableSignal
} from "@angular/core";
import { FormArray, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { EXCEL_MIME_TYPE, PDF_MIME_TYPE, XLSX_MIME_TYPE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { openFileInNewTab } from "@shared/functions";
import {
	FreeItemForm,
	IInventoryMasterInventoryItemsSupplierCreateEditForm,
	PromotionForm
} from "@shared/models/forms/inventory-master-inventory-items-supplier-create-edit.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IInventoryMasterInventoryItemFilters } from "@shared/models/interfaces/filters/IInventoryMasterInventoryItemFilters";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterInventoryItemHttpServices } from "@shared/services/local-services/http/inventory-master-inventory-item-http.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-promotion-and-criteria-information",
	templateUrl: "./promotion-and-criteria-information.component.html",
	styleUrls: ["./promotion-and-criteria-information.component.scss"],
	host: {
		class: "grid grid-cols-2 gap-4"
	},
	providers: [InventoryMasterInventoryItemWrapperServices, InventoryMasterInventoryItemHttpServices],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PromotionAndCriteriaInformationComponent
	extends BaseComponent
	implements OnInit, AfterViewInit, OnChanges
{
	@Input({ required: true }) supplierForm: FormGroup<IInventoryMasterInventoryItemsSupplierCreateEditForm>;
	@Input({ required: true }) paymentMethodEnumData: Array<AutoCompleteOption<any>>;
	public promotionTypeOptions: Array<AutoCompleteOption<any>> = [];
	public freeTypeOptions: Array<AutoCompleteOption<any>> = [];

	selectedPromotionTypes: { [key: number]: any } = {};
	currentPromotionTypesCount: number = 0;

	isDisableAddedPromotion: boolean = false;

	private pageConfig: IInventoryMasterInventoryItemFilters = {
		page_no: 1,
		is_active: 1
	};

	public getEnumData() {
		const promotionType: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.PROMOTION_TYPE };

		const freeType: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.FREE_TYPE };

		forkJoin([this.sharedWrapperService.getEnumType(promotionType), this.sharedWrapperService.getEnumType(freeType)])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([promotionType, freeType]) => {
					this.promotionTypeOptions = promotionType;

					this.freeTypeOptions = freeType;
				}
			});
	}

	protected itemNameListApi = (filter: ICommonFiltersV2) => {
		filter.is_active = 1;
		return this.inventoryMasterInventoryItemWrapperServices
			.getInventoryItemListAutocomplete({
				...filter
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};
	protected fileReset: WritableSignal<boolean> = signal(false);

	protected readonly UploadDocumentEnum = UploadDocumentEnum;
	protected readonly acceptedFileTypes: Array<string> = [PDF_MIME_TYPE, EXCEL_MIME_TYPE, XLSX_MIME_TYPE];

	protected itemIds: any;

	constructor(
		private inventoryMasterInventoryItemWrapperServices: InventoryMasterInventoryItemWrapperServices,
		private _cdr: ChangeDetectorRef,
		private sharedWrapperService: SharedWrapperService,
		private _sharedWrapperService: SharedWrapperService,
		private _utilityService: UtilityService,
		public _router: Router,
		public route: ActivatedRoute
	) {
		super();
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit() {}

	// ngAfterViewInit(): void {
	// 	this.getEnumData();
	// 	this.itemIds = this.route.snapshot.params["id"];
	// 	this.promotionTypeOptions.forEach(option => (option.disabled = false));
	// 	this.supplierForm.controls.promotions.controls.push(
	// 		new FormGroup(PromotionForm.createNewForm(this.itemIds, this.paymentMethodEnumData))
	// 	);

	// 	this._cdr.markForCheck();
	// }

	ngAfterViewInit(): void {
		this.getEnumData();
		this.itemIds = this.route.snapshot.params["id"];
		this.promotionTypeOptions.forEach(option => (option.disabled = false));

		const newPromotion = new FormGroup(PromotionForm.createNewForm(this.itemIds, this.paymentMethodEnumData));
		this.supplierForm.controls.promotions.push(newPromotion);

		const freeItemsArray = newPromotion.get("freeItems") as FormArray;
		if (freeItemsArray.length > 0) {
			const firstFreeItem = freeItemsArray.at(0) as FormGroup;
			const itemNameId = firstFreeItem.get("itemNameId")?.value;

			if (itemNameId) {
				const filters = { selected_id: itemNameId, is_active: 1 };
				this.inventoryMasterInventoryItemWrapperServices.getInventoryItemList(filters).subscribe({
					next: response => {
						if (response && response.content && response.content.length > 0) {
							const item = response.content.find(item => item.id === itemNameId);

							if (item) {
								firstFreeItem.patchValue({
									itemName: item.item_name
								});
							}
						}
					},
					error: err => {
						console.error("Failed to fetch item name", err);
					}
				});
			}
		}

		this._cdr.markForCheck();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["supplierForm"] && !changes["supplierForm"].firstChange) {
			this.fileReset.set(!this.fileReset());
			this.selectedPromotionTypes = {};
			for (let i = 0; i < (this.supplierForm.controls.promotions ?? []).length; i++) {
				(this.selectedPromotionTypes as any)[i] = this.promotionTypeOptions.find(
					id => id.id == this.supplierForm!.controls.promotions.controls.at(i)?.controls.promotionTypeId.value
				)?.value;
			}
		}
	}

	protected onAddPromotion(): void {
		const promotionsArray = this.supplierForm.get("promotions") as FormArray;
		if (promotionsArray.length < 2) {
			promotionsArray.push(new FormGroup(PromotionForm.createNewForm(this.itemIds, this.paymentMethodEnumData)));
			this.updateOptionsAvailability();
		}
	}

	protected onDeletePromotion(promotionIndex: number): void {
		const promotionsArray = this.supplierForm.get("promotions") as FormArray;
		promotionsArray.removeAt(promotionIndex);
		this.supplierForm.controls.promotions.updateValueAndValidity();

		this.updateOptionsAvailability();

		let updatedSelectedPromotionTypes: { [index: number]: any } = {};
		Object.keys(this.selectedPromotionTypes).forEach(keyStr => {
			const key = parseInt(keyStr, 10);
			if (!isNaN(key)) {
				if (key < promotionIndex) {
					updatedSelectedPromotionTypes[key] = this.selectedPromotionTypes[key];
				} else if (key > promotionIndex) {
					updatedSelectedPromotionTypes[key - 1] = this.selectedPromotionTypes[key];
				}
			}
		});
		this.selectedPromotionTypes = updatedSelectedPromotionTypes;
	}

	protected onAddFreeItem(promotionIndex: number, freeItemIndex: number): void {
		this.supplierForm.controls.promotions.at(promotionIndex).controls.freeItems.push(new FormGroup(new FreeItemForm()));
	}

	protected onDeleteFreeItem(promotionIndex: number, freeItemIndex: number): void {
		this.supplierForm.controls.promotions.at(promotionIndex).controls.freeItems.controls.splice(freeItemIndex, 1);
		this.supplierForm.controls.promotions.at(promotionIndex).controls.freeItems.updateValueAndValidity();
	}

	protected onPromotionTypeChanges(index: number, data?: AutoCompleteOption<any>): void {
		if (!data) return;

		const promotionsArray = this.supplierForm.get("promotions") as FormArray;
		const promotionFormGroup = promotionsArray.at(index) as FormGroup;

		const previousSelection = this.selectedPromotionTypes[index];
		this.selectedPromotionTypes[index] = data.value;
		if (previousSelection !== data.value) {
			this.applyPromotionTypeValidators(promotionFormGroup, data.value as string);
		}
		this.handlePromotionTypeDuplicates(index, data.value);
		this.updateOptionsAvailability();
	}

	protected openFile(bucketId: number) {
		this.sharedWrapperService
			.getDocuments("application/image", `bucket/${bucketId}`)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					openFileInNewTab(res);
				}
			});
	}

	public fileRemoved(bucketId: any) {
		if (!bucketId) return;

		this.sharedWrapperService
			.deleteDocumentFileByEndpointNIds("inventory/item-info", parseInt(bucketId))
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this._utilityService.showSnackBarCloseLabel(res.data);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private applyPromotionTypeValidators(promotionFormGroup: FormGroup, promotionType: string): void {
		if (!promotionFormGroup) return;
		if (promotionType === "Discount") {
			promotionFormGroup.get("minimumValue")?.setValidators([Validators.required]);
			promotionFormGroup.get("discountRate")?.setValidators([Validators.required]);
			promotionFormGroup.get("minimumQuantity")?.clearValidators();
			promotionFormGroup.get("freeItems")?.clearValidators();
		} else if (promotionType !== "Discount") {
			promotionFormGroup.get("minimumValue")?.clearValidators();
			promotionFormGroup.get("discountRate")?.clearValidators();
			promotionFormGroup.get("minimumQuantity")?.setValidators([Validators.required]);
			const freeItems = promotionFormGroup.get("freeItems") as FormArray;
			freeItems.controls.forEach(control => {
				control.get("itemName")?.setValidators([Validators.required]);
				control.get("itemName")?.updateValueAndValidity();
			});
		}

		promotionFormGroup.get("minimumValue")?.updateValueAndValidity();
		promotionFormGroup.get("discountRate")?.updateValueAndValidity();
		promotionFormGroup.get("minimumQuantity")?.updateValueAndValidity();
		promotionFormGroup.get("freeItems")?.updateValueAndValidity();
	}

	private handlePromotionTypeDuplicates(index: number, promotionType: any): void {
		const promotionsArray = this.supplierForm.get("promotions") as FormArray;
		const isDuplicateType = promotionsArray.controls.some((promoFormGroup, idx) => {
			return idx !== index && promoFormGroup.get("promotionTypeId")?.value === promotionType;
		});

		if (isDuplicateType) {
			this.resetSubsequentPromotions(index, promotionType);
		}
	}

	private resetSubsequentPromotions(changedIndex: number, resetType: any): void {
		const promotionsArray = this.supplierForm.get("promotions") as FormArray;
		promotionsArray.controls.forEach((promoFormGroup, idx) => {
			if (idx !== changedIndex) {
				const promoTypeControl = promoFormGroup.get("promotionTypeId");
				if (promoTypeControl && this.selectedPromotionTypes[idx] === resetType) {
					promoTypeControl.reset();
					if (this.selectedPromotionTypes[idx]) {
						this.currentPromotionTypesCount--;
						delete this.selectedPromotionTypes[idx];
					}
				}
			}
		});
	}

	private updateOptionsAvailability(): void {
		this.promotionTypeOptions.forEach(option => (option.disabled = false));
		const selectedValues = new Set();
		Object.values(this.selectedPromotionTypes).forEach(value => {
			selectedValues.add(value);
		});
		this.promotionTypeOptions.forEach(option => {
			if (selectedValues.has(option.value)) {
				option.disabled = true;
			}
		});
		this._cdr.markForCheck();
	}

	protected onFreeItemChanges(promotionIndex: number, freeItemIndex: number, data?: AutoCompleteOption<any>): void {
		const promotionsArray = this.supplierForm.get("promotions") as FormArray;
		const promotionFormGroup = promotionsArray.at(promotionIndex) as FormGroup;
		const freeItemsArray = promotionFormGroup.get("freeItems") as FormArray;

		if (data) {
			// if (freeItemIndex < freeItemsArray.length) {
			// 	const freeItemFormGroup = freeItemsArray.at(freeItemIndex) as FormGroup;
			// 	freeItemFormGroup.patchValue({
			// 		itemNameId: data.id,
			// 		itemName: data.value
			// 	});
			// }

			if (freeItemIndex < freeItemsArray.length) {
				const freeItemFormGroup = freeItemsArray.at(freeItemIndex) as FormGroup;
				const itemId = freeItemFormGroup.get("itemId")?.value;

				if (itemId) {
					freeItemFormGroup.patchValue({
						itemId: itemId,
						itemNameId: data.id,
						itemName: data.value
					});
				} else {
					freeItemFormGroup.patchValue({
						itemId: null,
						itemNameId: data.id,
						itemName: data.value
					});
				}
			}
		}
	}

	protected onFreeItemTypeChanges(promotionIndex: number, freeItemIndex: number, data?: AutoCompleteOption<any>): void {
		const promotionsArray = this.supplierForm.get("promotions") as FormArray;
		const promotionFormGroup = promotionsArray.at(promotionIndex) as FormGroup;
		const freeItemsArray = promotionFormGroup.get("freeItems") as FormArray;

		if (data) {
			if (freeItemIndex < freeItemsArray.length) {
				const freeItemFormGroup = freeItemsArray.at(freeItemIndex) as FormGroup;
				freeItemFormGroup.patchValue({
					freeTypeId: data.id,
					freeTypeName: data.value
				});
			}
		}
	}
}
