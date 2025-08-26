import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	QueryList,
	signal,
	ViewChildren,
	WritableSignal
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { PoFormModel, ProcurementIncomingPrFormModel } from "@shared/models/forms/procurement-incoming-pr.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ProcurementIncomingPrWrapperService } from "@shared/services/local-services/wrapper/procurement-incoming-pr.service";
import { PurchaseOrderFormHelper } from "./purchase-order-form.helper";
import { filter, finalize, forkJoin, map, Observable, of } from "rxjs";
import { getDefaultErrorHandlerConfig } from "@shared/functions";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { InventoryPoTypeEnum } from "@shared/enums/inventory-po-type.enum";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterSettingViewModel } from "@shared/models/view/inventory-master-setting.view";
import { ProcurementPurchaseOrderPayload } from "@shared/models/payload/procurement-purchase-order.payload";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { InventoryPoReceiveWrapperServices } from "@shared/services/local-services/wrapper/inventory-po-receive-wrapper.service";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { PoInfoCardComponent } from "./po-info-card/po-info-card.component";
import { MatDialog } from "@angular/material/dialog";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { POStatusEnum, PRItemFreshnessEnum } from "@shared/enums/inventory.enum";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { ProcurementPoTypeEnum } from "@shared/enums/listing-tab-type.enum";

@Component({
	selector: "app-purchase-order-form",
	templateUrl: "./purchase-order-form.component.html",
	styleUrls: ["./purchase-order-form.component.scss"],
	host: {
		class: "w-full"
	},
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "procurement" }, PurchaseOrderFormHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PurchaseOrderFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChildren(PoInfoCardComponent) private _poInfoCardComponents: QueryList<PoInfoCardComponent>;

	protected procurementIncomingPrForm: FormGroup<ProcurementIncomingPrFormModel> = new FormGroup(
		new ProcurementIncomingPrFormModel()
	);
	protected isLoading: WritableSignal<boolean> = signal(false);
	protected isSaving: WritableSignal<boolean> = signal(false);
	protected selectedPoType: WritableSignal<InventoryPoTypeEnum | null> = signal(null);
	protected vatCharge: WritableSignal<number | null> = signal(null);
	protected isNewItem: WritableSignal<boolean> = signal(false);
	protected canPrint: WritableSignal<boolean> = signal(true);
	protected canCancel: WritableSignal<boolean> = signal(false);
	protected newItemFreshnessId: number;
	protected poStatus: WritableSignal<POStatusEnum | null> = signal(null);
	protected inventoryTypeEnumData: WritableSignal<AutoCompleteOption<any>[]> = signal([]);

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(
		ErrorHandlerEnum.PROCUREMENT_INCOMING_PR_SELECTED_IDS
	);
	protected readonly POStatusEnum = POStatusEnum;

	private _selectedIds: number[];
	private _listingTile: ListingTileEnum;

	constructor(
		private _cdr: ChangeDetectorRef,
		private _activatedRoute: ActivatedRoute,
		private _utilityService: UtilityService,
		private _procurementIncomingPrWrapperService: ProcurementIncomingPrWrapperService,
		private _inventoryOtherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private _translocoService: TranslocoService,
		private _router: Router,
		private _sharedWrapperService: SharedWrapperService,
		private _inventoryPoReceiveWrapperServices: InventoryPoReceiveWrapperServices,
		private _matDialog: MatDialog,
		private _authenticationService: AuthenticationService
	) {
		super();

		this._listingTile = this._activatedRoute.snapshot.data["listingTileEnum"];
		this.isNewItem.set(this._activatedRoute.snapshot.data["listingType"] === ProcurementPoTypeEnum.NEW);

		if (this._listingTile === ListingTileEnum.PROCUREMENT_PO) {
			this.canCancel.set(true);
		}

		const currentUser = this._authenticationService.currentUser;
		this.procurementIncomingPrForm.controls.created_by_id.setValue(currentUser.idUlid);
	}

	ngOnInit() {
		this._loadPoForms();
	}

	ngAfterViewInit(): void {}

	protected onPageReload(): void {
		if (!this.isNewItem()) this._getPoList(this._selectedIds);
	}

	protected onPoTypeChanged(data: AutoCompleteOption<any>): void {
		this.selectedPoType.set(data.value as InventoryPoTypeEnum);
	}

	protected routeToBack(): void {
		this._router.navigate([`../`], {
			relativeTo: this._activatedRoute
		});
	}

	protected onSendToVendor() {
		this.isSaving.set(true);

		const obs$ = forkJoin(
			this._selectedIds.map(element => this._procurementIncomingPrWrapperService.sendToVendor(element))
		);

		obs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSaving.set(false);
				})
			)
			.subscribe({
				next: (res: any) => {
					const successMessage = this._translocoService.translate(
						"sent_has_been_saved_successfully",
						{},
						"procurement"
					);
					this._utilityService.showSnackBarCloseLabel(successMessage);
					this._getPoList(this._selectedIds);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
				}
			});
	}

	protected onCancel(): void {
		this._matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this._translocoService.selectTranslate(
						"are_you_sure_you_want_to_cancel_po_this_purchase_order",
						{},
						"procurement"
					),
					title: this._translocoService.selectTranslate("confirm_cancel_po", {}, "procurement"),
					deleteActionCallback: (reason: string) =>
						this._procurementIncomingPrWrapperService.cancelPo(this._selectedIds, reason),
					successMsg: this._translocoService.translate("cancelled_has_been_saved_successfully", {}, "procurement"),
					icon: "help",
					isNote: true,
					confirmText: this._translocoService.translate("cancel_po", {}, "procurement")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil(), filter(Boolean))
			.subscribe({
				next: () => {
					this._getPoList(this._selectedIds);
				}
			});
	}

	protected onPrint(): void {}

	protected onSave(): void {
		if (this.procurementIncomingPrForm.invalid) {
			this.procurementIncomingPrForm.markAllAsTouched();

			for (const component of this._poInfoCardComponents) {
				component.refreshView();
			}

			this._utilityService.scrollToError();

			return;
		}

		this._createAndUpdatePo();
	}

	private _loadPoForms(): void {
		this._activatedRoute.queryParams.subscribe(params => {
			const ids = params["ids"] ? params["ids"].split(",").map((element: any) => Number(element)) : [];

			this._selectedIds = ids;

			this._getPoList(this._selectedIds);
		});
	}

	private _getPoList(ids: number[] = []): void {
		this.isLoading.set(true);

		const poListApi$ = ids.length
			? this._listingTile === ListingTileEnum.PROCUREMENT_INCOMING_PR
				? this._procurementIncomingPrWrapperService.getAllIncomingPr(ids)
				: forkJoin(ids.map(element => this._procurementIncomingPrWrapperService.getPoItemInfobyId(element)))
			: of({} as any);

		forkJoin([
			poListApi$,
			this._getVatPercent(),
			this._getFineRatePerDay(),
			this._getItemFreshnessEnumData(),
			this._getInventoryTypeEnumData()
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading.set(false);
				})
			)
			.subscribe({
				next: ([incomingPrRes, vatChargeRes, fineRatePerDatRes, itemFreshnessEnumRes, inventoryTypeEnumRes]) => {
					const existingItemFreshness = itemFreshnessEnumRes.find(
						element => element.value === PRItemFreshnessEnum.EXISTING_ITEM
					)!;
					this.newItemFreshnessId = itemFreshnessEnumRes.find(
						element => element.value === PRItemFreshnessEnum.NEW_ITEM
					)!.id;
					const currentUser = this._authenticationService.currentUser;

					this.vatCharge.set(vatChargeRes.value_number);

					if (!this.isNewItem()) {
						if (!Array.isArray(incomingPrRes)) {
							this.procurementIncomingPrForm = new FormGroup(
								ProcurementIncomingPrFormModel.mapFromViewModel(
									incomingPrRes,
									vatChargeRes.value_number,
									fineRatePerDatRes.value_double,
									existingItemFreshness.id
								)
							);
						} else {
							this.procurementIncomingPrForm = new FormGroup(
								ProcurementIncomingPrFormModel.mapFromPoViewModel(
									incomingPrRes,
									vatChargeRes.value_number,
									fineRatePerDatRes.value_double,
									existingItemFreshness.id
								)
							);

							this.poStatus.set(incomingPrRes.at(0)?.po_status?.name);
						}
					} else {
						this.procurementIncomingPrForm.controls.po_list.push(
							new FormGroup<PoFormModel>(new PoFormModel(vatChargeRes.value_number, fineRatePerDatRes.value_double))
						);
					}

					this.procurementIncomingPrForm.controls.created_by_id.setValue(currentUser.idUlid);
					this.inventoryTypeEnumData.set(inventoryTypeEnumRes);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
					this.routeToBack();
				}
			});
	}

	private _getVatPercent(): Observable<InventoryMasterSettingViewModel> {
		const filters = {
			type: "vat_charge",
			module: "inventory"
		};
		return this._inventoryOtherSetupWrapperService.getSettingData(filters).pipe(this.pickFirstOrUntil());
	}

	private _getFineRatePerDay(): Observable<InventoryMasterSettingViewModel> {
		const filters = {
			type: "fine_per_day",
			module: "inventory"
		};
		return this._inventoryOtherSetupWrapperService.getSettingData(filters).pipe(this.pickFirstOrUntil());
	}

	private _getItemFreshnessEnumData(): Observable<AutoCompleteOption<any>[]> {
		return this._sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.PURCHASE_REQUEST_ITEM_FRESHNESS })
			.pipe(this.pickFirstOrUntil());
	}

	private _getInventoryTypeEnumData(): Observable<AutoCompleteOption<any>[]> {
		return this._sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_TYPE })
			.pipe(this.pickFirstOrUntil());
	}

	private _createAndUpdatePo(): void {
		const payload: ProcurementPurchaseOrderPayload[] =
			this.procurementIncomingPrForm.value.po_list?.map(element => {
				return ProcurementPurchaseOrderPayload.mapFromFormModel(this.procurementIncomingPrForm.value, element);
			}) ?? [];

		this.isSaving.set(true);

		const obs$ = payload.at(0)?.id
			? forkJoin(payload.map(element => this._procurementIncomingPrWrapperService.updatePo(element))).pipe(
					map(res => this._selectedIds)
			  )
			: this._procurementIncomingPrWrapperService.createPo(payload);

		obs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSaving.set(false);
				})
			)
			.subscribe({
				next: res => {
					const successMessage = this._translocoService.translate(
						"saved_has_been_saved_successfully",
						{},
						"procurement"
					);
					this._utilityService.showSnackBarCloseLabel(successMessage);

					if (payload.at(0)?.id) {
						this._getPoList(this._selectedIds);
					} else {
						this._router.navigate([`../../${SUB_MENU_ROUTES.procurementPOList}/detail`], {
							relativeTo: this._activatedRoute,
							queryParams: {
								ids: res.join()
							}
						});
					}
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
				}
			});
	}
}
