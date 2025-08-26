import { debounceTime, filter, finalize, map, of, skip, Subject, switchMap, takeUntil, timer } from "rxjs";

import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	ElementRef,
	Input,
	OnDestroy,
	OnInit,
	signal,
	TemplateRef,
	ViewChild,
	WritableSignal
} from "@angular/core";
import { FormArray, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	DEFAULT_DIALOG_WIDTH,
	DEFAULT_PAGE_SIZE,
	EXCEL_MIME_TYPE,
	MODAL_WIDTH_SM,
	PDF_MIME_TYPE,
	TABLE_LOAD_DELAY,
	XLSX_MIME_TYPE
} from "@shared/constants/utility";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { getVatAmount, getVatPercent } from "@shared/functions/procurement-incoming-pr-utility.function";
import { ItemFormModel, PoFormModel } from "@shared/models/forms/procurement-incoming-pr.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryMasterInventoryItemViewModel } from "@shared/models/view/inventory-master-inventory-item.view";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { PurchaseOrderFormHelper } from "../purchase-order-form.helper";
import { SelectApprovalTeamsComponent } from "../select-approval-teams/select-approval-teams.component";
import { InventoryPoTypeEnum } from "@shared/enums/inventory-po-type.enum";
import { InventoryTypeEnum } from "@shared/enums/inventory-master.enum";
import { IInventoryMasterApprovalCommitteeTeams } from "@shared/models/interfaces/http/IInventoryMasterApprovalCommitteeMembers";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { FreeTypeEnum } from "@shared/enums/free-type.enum";
import { PurchaseTextDialogComponent } from "./purchase-text-dialog/purchase-text-dialog.component";
import { IPurchaseTextDialogInput } from "./purchase-text-dialog/purchase-text-dialog-input";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryPurchaseRequestItemListViewModel } from "@shared/models/view/inventory-purchase-request.view";
import { TranslocoService } from "@jsverse/transloco";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-po-info-card",
	templateUrl: "./po-info-card.component.html",
	styleUrls: ["./po-info-card.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PoInfoCardComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
	@ViewChild("actionTemplate") public _actionTemplate: TemplateRef<ElementRef<HTMLElement>>;

	@Input({ required: true }) order: number;
	@Input({ required: true }) form: FormGroup<PoFormModel>;
	@Input({ required: true }) selectedPoType: InventoryPoTypeEnum | null;
	@Input({ required: true }) vatCharge: number;
	@Input({ required: true }) isNewForm: boolean;
	@Input({ required: true }) newItemFreshnessId: number;
	@Input({ required: true }) isDisabled: boolean;
	@Input({ required: true }) stockId: number;
	@Input({ required: true }) inventoryTypeEnumData: AutoCompleteOption<any>[];

	protected isLoading: WritableSignal<boolean> = signal(false);
	protected isViewMode: WritableSignal<boolean> = signal(true);
	protected columns: WritableSignal<Array<ITableColumn<FormGroup<ItemFormModel>>>> = signal([]);
	protected inventoryItemInfoFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		sort_as: "desc",
		sort_on: "updated_at",
		search_in: "item_id,item_name"
	};
	protected itemInfoApi = (filters: ICommonFiltersV2 | any) => {
		filters.is_active = 1;
		filters.stock_overview = this.stockId;
		filters.vendor_id = this.form.value.vendor;

		if (this.selectedPoType === InventoryPoTypeEnum.HIRING) {
			filters.inventory_type = this.inventoryTypeEnumData
				.filter(element => element.value === InventoryTypeEnum.SERVICE)
				.map(element => element.id);
		}

		return this._inventoryMasterWrapperInventoryItemService.getInventoryItemListAutocomplete(filters).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected freeItemInfoApi = (filters: ICommonFiltersV2 | any) => {
		filters.is_active = 1;
		filters.stock_overview = this.stockId;

		return this._inventoryMasterWrapperInventoryItemService.getInventoryItemListAutocomplete(filters).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected poNumberListApi = (filters: ICommonFiltersV2 | any) => {
		filters.is_active = 1;

		return this._inventoryOtherSetupWrapperService.getPONumberListAutoComplete(filters).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected vendorsApi = (filters: ICommonFiltersV2 | any) => {
		// filters.sort_on = "primary_vendor_status";
		// filters.sort_as = "desc";
		// filters.stock_overview = this.stockId;

		return this._inventoryMasterWrapperInventoryItemService
			.getVendorItemListAutocomplete(undefined as any, filters)
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};
	protected freeType$ = timer(0).pipe(
		switchMap(() => this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.FREE_TYPE }))
	);
	protected isEditReconcileNetTotal: WritableSignal<boolean> = signal(false);
	protected isEditReconcileVat: WritableSignal<boolean> = signal(false);
	protected isEditReconcileGrandTotal: WritableSignal<boolean> = signal(false);
	protected formData: WritableSignal<FormArray<FormGroup<ItemFormModel>> | null> = signal(null);
	protected resetItemSelector: WritableSignal<boolean> = signal(false);

	protected readonly StatusEnum = StatusEnum;
	protected readonly UploadDocumentEnum = UploadDocumentEnum;
	protected readonly InventoryPoTypeEnum = InventoryPoTypeEnum;
	protected readonly InventoryTypeEnum = InventoryTypeEnum;
	protected readonly free = "[&_.ng-value-container]:!p-0 [&_.ng-value-container]:!border-0";
	protected readonly acceptedFileTypes: string[] = [PDF_MIME_TYPE, EXCEL_MIME_TYPE, XLSX_MIME_TYPE];
	protected readonly FreeTypeEnum = FreeTypeEnum;

	private _unSubscribeReconcilationNetTotalFormControl$: Subject<void> = new Subject();
	private _unSubscribeReconcilationVatFormControl$: Subject<void> = new Subject();
	private _unSubscribeReconcilationGrandTotalFormControl$: Subject<void> = new Subject();
	private _tempItemForm: FormArray<FormGroup<ItemFormModel>> | null = null;

	constructor(
		private _inventoryMasterWrapperInventoryItemService: InventoryMasterInventoryItemWrapperServices,
		private _cdr: ChangeDetectorRef,
		private _purchaseOrderFormHelper: PurchaseOrderFormHelper,
		private _matDialog: MatDialog,
		private _sharedWrapperService: SharedWrapperService,
		private _inventoryOtherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService
	) {
		super();
	}

	public refreshView(): void {
		this._cdr.markForCheck();
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit() {
		if (!this.form.controls.items.length) {
			this.addMore();
			this.switchToEditMode();
		}

		this._refresTableItem();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	override ngOnDestroy() {
		super.ngOnDestroy();

		this._unSubscribeReconcilationVatFormControl$.next();
		this._unSubscribeReconcilationVatFormControl$.complete();
		this._unSubscribeReconcilationNetTotalFormControl$.next();
		this._unSubscribeReconcilationNetTotalFormControl$.complete();
	}

	protected switchToEditMode(): void {
		this._tempItemForm = new FormArray<FormGroup<ItemFormModel>>(
			this.form.controls.items.getRawValue().map(element => {
				const formGroup = new FormGroup<ItemFormModel>(new ItemFormModel());
				formGroup.setValue(element);

				return formGroup;
			})
		);

		this.isViewMode.set(false);
	}

	protected saveItems(): void {
		this.isViewMode.set(true);
		PoFormModel.updateCalculation(this.form);
		this.resetBillReconciliation();
	}

	protected cancelUpdate(): void {
		this.form.controls.items.setValue(this._tempItemForm!.getRawValue());
		this._tempItemForm = null;
		this.isViewMode.set(true);
	}

	protected addMore(): void {
		this.form.controls.items.push(new FormGroup(new ItemFormModel()));
		this._refresTableItem();
	}

	protected openFavoriteDialog(): void {}

	protected fileRemoved(bucketId: any): void {
		this.form.controls.file_id.setValue(null);
	}

	protected fileAdded(file: any): void {
		this.form.controls.file_id.setValue(file.id);
	}

	protected inventoryItemChanges(
		index: number,
		data?: AutoCompleteOption<InventoryMasterInventoryItemViewModel>
	): void {
		const isFreeItem = this.form.controls.items.at(index).value.is_free_item;
		const form = this.form.controls.items.at(index);

		if (!data?.data) {
			form.controls.qty.reset();
			form.controls.meta_data.reset();

			return;
		}

		if (isFreeItem) {
			const supplierData = (data?.data!.inventory_item_supplier ?? []).find(
				element => element.primary_vendor_status === 1
			);

			if (!supplierData) {
				const errorMessage = this._translocoService.translate("primary_supplier_not_found", {}, "procurement");
				this._utilityService.displayErrorSnackbarWithMessage(errorMessage);

				form.controls.item_id.reset();
				form.controls.meta_data.reset();

				return;
			}

			const viewData = InventoryPurchaseRequestItemListViewModel.mapFromInventoryMasterInventoryItemViewModel(
				supplierData,
				data?.data!,
				this.vatCharge
			);

			form.patchValue({
				item_id: viewData?.inventory_item_info.id,
				meta_data: {
					...viewData,
					inventory_item_id: viewData?.inventory_item_info.item_id!,
					inventory_item_name: viewData?.inventory_item_info.item_name!
				}
			});
		} else {
			const supplierData = (data?.data!.inventory_item_supplier ?? []).find(
				element => element.vendor_id?.id === this.form.value.vendor
			)!;

			const viewData = InventoryPurchaseRequestItemListViewModel.mapFromInventoryMasterInventoryItemViewModel(
				supplierData,
				data?.data!,
				this.vatCharge
			);
			this._deleteMasterItemFreeItems(form, true);

			form.setValue(
				new FormGroup(
					ItemFormModel.mapFromViewModel(viewData, this.vatCharge, this.newItemFreshnessId, true)
				).getRawValue()
			);

			this._populateMainItemFreeItems(form, index);
			this._refresTableItem();
		}

		this.form.controls.items.updateValueAndValidity();
	}

	protected qtyChanges(form: FormGroup<ItemFormModel>): void {
		if (form.value.qty !== null && form.value.item_id && !form.value.is_free_item) {
			ItemFormModel.updateCalculation(form, this.form.value.vat_percent ?? 0);
		}
		this._refresTableItem();
		this.form.controls.items.updateValueAndValidity();
	}

	protected freeTypeChanges(index: number, data?: AutoCompleteOption<any>): void {
		this.form.controls.items.at(index).controls.free_type_name.setValue((data?.value as any) ?? null);
	}

	protected deleteItem(index: number): void {
		this._deleteMasterItemFreeItems(this.form.controls.items.at(index));
		this.form.controls.items.removeAt(index);
		this._refresTableItem();
	}

	protected onSelectTeamMember(): void {
		const dialogRef = this._matDialog.open<SelectApprovalTeamsComponent, void, IInventoryMasterApprovalCommitteeTeams>(
			SelectApprovalTeamsComponent,
			{
				autoFocus: false,
				width: MODAL_WIDTH_SM
			}
		);
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil(), filter(Boolean))
			.subscribe(res => {
				this.form.controls.approval_team.setValue(res);
				this.form.controls.approval_team_name.setValue(res.name);
			});
	}

	protected editReconcileNetTotal(): void {
		this.isEditReconcileNetTotal.set(true);

		const { net_total, net_total_reconciliation, net_total_default } = this.form.value;

		this.form.controls.net_total_temp.setValue(net_total ?? null);
		this.form.controls.net_total_reconciliation_temp.setValue(net_total_reconciliation ?? null);

		this.form.controls.net_total_temp.valueChanges
			.pipe(debounceTime(300), skip(1), takeUntil(this._unSubscribeReconcilationNetTotalFormControl$))
			.subscribe(res => {
				const netTotalReconciliation = (Number(res ?? 0) - Number(net_total_default ?? 0)).toFixed(2);

				this.form.controls.net_total_reconciliation_temp.setValue(netTotalReconciliation, {
					emitEvent: false
				});

				this.form.markAllAsTouched();
			});

		this.form.controls.net_total_reconciliation_temp.valueChanges
			.pipe(debounceTime(300), skip(1), takeUntil(this._unSubscribeReconcilationNetTotalFormControl$))
			.subscribe(res => {
				const netTotal = (Number(net_total_default ?? 0) + Number(res ?? 0)).toFixed(2);

				this.form.controls.net_total_temp.setValue(netTotal, {
					emitEvent: false
				});

				this.form.markAllAsTouched();
			});
	}

	protected discardEditReconcileNetTotal(): void {
		this._unSubscribeReconcilationNetTotalFormControl$.next();
		this.isEditReconcileNetTotal.set(false);
		this.form.controls.net_total_temp.reset();
		this.form.controls.net_total_reconciliation_temp.reset();
	}

	protected reconcileNetTotal(): void {
		const {
			net_total_temp,
			net_total_reconciliation_temp,
			vat_percent,
			vat_amount_default,
			grand_total_default,
			sub_total,
			meta_data
		} = this.form.value;
		const netTotal = Number(net_total_temp ?? 0);
		const vatAmount = getVatAmount(
			netTotal,
			vat_percent!,
			sub_total ?? 0,
			meta_data?.vendor?.discount_rate_per_bill_status ? true : false
		);
		const vatReconciliation = (vatAmount - Number(vat_amount_default ?? 0)).toFixed(2);
		const grandTotal = (netTotal + vatAmount).toFixed(2);
		const grandTotalReconciliation = (Number(grandTotal) - Number(grand_total_default ?? null)).toFixed(2);

		this.form.controls.net_total.setValue(netTotal.toString());
		this.form.controls.net_total_reconciliation.setValue(net_total_reconciliation_temp ?? null);
		this.form.controls.vat_amount.setValue(vatAmount.toString());
		this.form.controls.vat_reconciliation.setValue(vatReconciliation);
		this.form.controls.grand_total.setValue(grandTotal);
		this.form.controls.grand_total_reconciliation.setValue(grandTotalReconciliation);
	}

	protected editReconcileVat(): void {
		this.isEditReconcileVat.set(true);

		const { vat_amount_default, net_total_default, vat, vat_amount, vat_reconciliation, sub_total, meta_data } =
			this.form.value;

		this.form.controls.vat_temp.setValue(vat ?? null);
		this.form.controls.vat_amount_temp.setValue(vat_amount ?? null);
		this.form.controls.vat_reconciliation_temp.setValue(vat_reconciliation ?? null);

		this.form.controls.vat_reconciliation_temp.valueChanges
			.pipe(debounceTime(300), skip(1), takeUntil(this._unSubscribeReconcilationVatFormControl$))
			.subscribe(res => {
				const vatAmount = Number(res ?? 0) + Number(vat_amount_default ?? 0);
				const vat = getVatPercent(Number(net_total_default ?? 0), vatAmount);

				this.form.controls.vat_temp.setValue(vat.toString(), {
					emitEvent: false
				});
				this.form.controls.vat_amount_temp.setValue(vatAmount.toString(), {
					emitEvent: false
				});

				this.form.markAllAsTouched();
			});

		this.form.controls.vat_temp.valueChanges
			.pipe(debounceTime(300), skip(1), takeUntil(this._unSubscribeReconcilationVatFormControl$))
			.subscribe(res => {
				const vatAmount = getVatAmount(
					Number(net_total_default ?? 0),
					Number(res ?? 0),
					sub_total ?? 0,
					meta_data?.vendor?.discount_rate_per_bill_status ? true : false
				);
				const vatReconciliation = Number((vatAmount - Number(vat_amount_default ?? 0)).toFixed(2));

				this.form.controls.vat_amount_temp.setValue(vatAmount.toString(), {
					emitEvent: false
				});
				this.form.controls.vat_reconciliation_temp.setValue(vatReconciliation as any, {
					emitEvent: false
				});

				this.form.markAllAsTouched();
			});

		this.form.controls.vat_amount_temp.valueChanges
			.pipe(debounceTime(300), skip(1), takeUntil(this._unSubscribeReconcilationVatFormControl$))
			.subscribe(res => {
				const vatReconciliation = Number(res ?? 0) - Number(vat_amount_default ?? 0);
				const vat = getVatPercent(Number(net_total_default ?? 0), Number(res ?? 0));

				this.form.controls.vat_temp.setValue(vat.toString(), {
					emitEvent: false
				});
				this.form.controls.vat_reconciliation_temp.setValue(vatReconciliation.toString(), {
					emitEvent: false
				});

				this.form.markAllAsTouched();
			});
	}

	protected discardEditReconcileVat(): void {
		this._unSubscribeReconcilationVatFormControl$.next();
		this.isEditReconcileVat.set(false);
		this.form.controls.vat_temp.reset();
		this.form.controls.vat_amount_temp.reset();
		this.form.controls.vat_reconciliation_temp.reset();
	}

	protected reconcileVat(): void {
		const { net_total_default, vat_temp, vat_amount_temp, vat_reconciliation_temp, grand_total_default } =
			this.form.value;
		const netTotal = Number(grand_total_default ?? 0) - Number(vat_amount_temp ?? 0);
		const netTotalReconciliation = (Number(netTotal) - Number(net_total_default ?? 0)).toFixed();

		this.form.controls.net_total.setValue(netTotal.toString());
		this.form.controls.net_total_reconciliation.setValue(netTotalReconciliation);
		this.form.controls.vat_amount.setValue(vat_amount_temp ?? null);
		this.form.controls.vat.setValue(vat_temp ?? null);
		this.form.controls.vat_reconciliation.setValue(vat_reconciliation_temp ?? null);
		this.form.controls.grand_total.setValue(grand_total_default ?? null);
		this.form.controls.grand_total_reconciliation.setValue(null);
	}

	protected editReconcileGrandTotal(): void {
		this.isEditReconcileGrandTotal.set(true);

		const { grand_total, grand_total_reconciliation, grand_total_default } = this.form.value;

		this.form.controls.grand_total_temp.setValue(grand_total ?? null);
		this.form.controls.grand_total_reconciliation_temp.setValue(grand_total_reconciliation ?? null);

		this.form.controls.grand_total_temp.valueChanges
			.pipe(debounceTime(300), skip(1), takeUntil(this._unSubscribeReconcilationGrandTotalFormControl$))
			.subscribe(res => {
				const grandTotalReconciliation = (Number(res ?? 0) - Number(grand_total_default ?? 0)).toFixed(2);

				this.form.controls.grand_total_reconciliation_temp.setValue(grandTotalReconciliation, {
					emitEvent: false
				});

				this.form.markAllAsTouched();
			});

		this.form.controls.grand_total_reconciliation_temp.valueChanges
			.pipe(debounceTime(300), skip(1), takeUntil(this._unSubscribeReconcilationGrandTotalFormControl$))
			.subscribe(res => {
				const grandTotal = (Number(grand_total_default ?? 0) + Number(res ?? 0)).toFixed(2);

				this.form.controls.grand_total_temp.setValue(grandTotal, {
					emitEvent: false
				});

				this.form.markAllAsTouched();
			});
	}

	protected discardEditReconcileGrandTotal(): void {
		this._unSubscribeReconcilationGrandTotalFormControl$.next();
		this.isEditReconcileGrandTotal.set(false);
		this.form.controls.grand_total_temp.reset();
		this.form.controls.grand_total_reconciliation_temp.reset();
	}

	protected reconcileGrandTotal(): void {
		const {
			grand_total_temp,
			grand_total_reconciliation_temp,
			net_total_default,
			vat_percent,
			vat_amount_default,
			sub_total,
			meta_data
		} = this.form.value;
		const vatAmount = getVatAmount(
			Number(grand_total_temp ?? 0),
			vat_percent!,
			sub_total ?? 0,
			meta_data?.vendor?.discount_rate_per_bill_status ? true : false
		);
		const vatReconciliation = (vatAmount - Number(vat_amount_default ?? 0)).toFixed(2);
		const netTotal = Number(grand_total_temp) - vatAmount;
		const netTotalReconciliation = Number(netTotal) - Number(net_total_default);

		this.form.controls.net_total.setValue(netTotal.toString());
		this.form.controls.net_total_reconciliation.setValue(netTotalReconciliation.toString());
		this.form.controls.vat_amount.setValue(vatAmount.toString());
		this.form.controls.vat_reconciliation.setValue(vatReconciliation);
		this.form.controls.grand_total.setValue(grand_total_temp ?? null);
		this.form.controls.grand_total_reconciliation.setValue(grand_total_reconciliation_temp ?? null);
	}

	protected resetBillReconciliation(): void {
		const {
			net_total,
			net_total_reconciliation,
			vat,
			vat_amount,
			vat_reconciliation,
			grand_total,
			grand_total_reconciliation
		} = this.form.controls;
		const { net_total_default, vat_amount_default, vat_percent, grand_total_default } = this.form.value;

		net_total.setValue(net_total_default!);
		net_total_reconciliation.setValue(null);
		vat.setValue(vat_percent!.toString());
		vat_amount.setValue(vat_amount_default!);
		vat_reconciliation.setValue(null);
		grand_total.setValue(grand_total_default!);
		grand_total_reconciliation.setValue(null);
	}

	protected openPurchaseTextDialog(title: string, text: string): void {
		this._matDialog
			.open<PurchaseTextDialogComponent, IPurchaseTextDialogInput>(PurchaseTextDialogComponent, {
				autoFocus: false,
				width: DEFAULT_DIALOG_WIDTH,
				data: {
					text,
					title
				}
			})
			.afterClosed();
	}

	protected addFreeItem(index: number): void {
		const parentItem = this.form.controls.items.at(index) as FormGroup<ItemFormModel>;

		const freeItem = new FormGroup<ItemFormModel>(new ItemFormModel());
		freeItem.controls.parent_form.setValue(parentItem);
		freeItem.controls.is_free_item.setValue(true);

		this.form.controls.items.insert(index + 1, freeItem);
		this._refresTableItem();
	}

	protected getDisplayIndex(currentIndex: number): number {
		let displayIndex = 1;
		for (let i = 0; i < currentIndex; i++) {
			if (!this.form.controls.items.at(i).controls.is_free_item.value) {
				displayIndex++;
			}
		}
		return displayIndex;
	}

	protected onPoPrefixChanges(data: AutoCompleteOption<any>): void {
		this.form.controls.po_prefix_name.setValue((data?.value as string) ?? null);
	}

	protected onVendorChanges(data: AutoCompleteOption<any>): void {
		if (data?.data) {
			PoFormModel.updateNewVendor(this.form, data.data);
			PoFormModel.updateCalculation(this.form);
			this.resetBillReconciliation();
			this.form.controls.items.clear();
			this.addMore();
		}
		this.switchToEditMode();

		setTimeout(() => {
			this.resetItemSelector.set(!this.resetItemSelector());
		});
	}

	private _setTableConfig(): void {
		this.columns.set(this._purchaseOrderFormHelper.getTableFormColumnHeaders(this._actionTemplate, this.vatCharge));
	}

	private _refresTableItem(): void {
		this.formData.set(
			new FormArray<FormGroup<ItemFormModel>>([
				...this.form.controls.items.controls.filter(element =>
					element.value.is_master_free_item
						? Number(element.value.parent_form?.value.qty) >=
						  Number(element.value.parent_form?.value.meta_data?.promotion_free_item_minimum_quantity)
						: true
				)
			])
		);
	}

	private _populateMainItemFreeItems(form: FormGroup<ItemFormModel>, index: number): void {
		const supplierData = form.value.meta_data!.inventory_item_supplier!;

		for (const freeItem of supplierData.inventory_item_supplier_promotion_criteria.flatMap(
			element => element.inventory_item_supplier_free_items
		)) {
			const freeItemForm = new FormGroup(
				ItemFormModel.mapFromViewModelFreeItem(freeItem, form, this.newItemFreshnessId, true)
			);

			this.form.controls.items.insert(index + 1, freeItemForm);
		}
	}

	private _deleteMasterItemFreeItems(form: FormGroup<ItemFormModel>, onlyMasterItem: boolean = false): void {
		const indexToRemove: number[] = [];

		const fromArray = this.form.controls.items;
		fromArray.controls.forEach((control, index) => {
			if (onlyMasterItem) {
				if (control.value.parent_form === form && control.value.is_master_free_item) {
					indexToRemove.push(index);
				}
			} else {
				if (control.value.parent_form === form) {
					indexToRemove.push(index);
				}
			}
		});
		indexToRemove.reverse().forEach(index => {
			fromArray.removeAt(index);
		});
	}
}
