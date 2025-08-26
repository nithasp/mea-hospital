import { finalize, map, Observable, of, shareReplay, switchMap, timer } from "rxjs";

import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnInit,
	Output,
	signal,
	WritableSignal
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ProcurementIncomingPrFormModel } from "@shared/models/forms/procurement-incoming-pr.form";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { InventoryPurchaseRequestItemListViewModel } from "@shared/models/view/inventory-purchase-request.view";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryPriorityEnum } from "@shared/enums/inventory.enum";
import { getCurrentDepartment, getCurrentNursingStation, isNullOrUndefined } from "@shared/functions";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { StockTypeEnum } from "@shared/enums/inventory-master.enum";

@Component({
	selector: "app-purchase-info",
	templateUrl: "./purchase-info.component.html",
	styleUrls: ["./purchase-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "procurement" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PurchaseInfoComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input({ required: true }) form: FormGroup<ProcurementIncomingPrFormModel>;
	@Input({ required: true }) isNewForm: boolean;
	@Input({ required: true }) isDisabled: boolean;
	@Output() poTypeSelected = new EventEmitter<AutoCompleteOption<any>>();

	protected isLoading: boolean = false;
	protected columns: WritableSignal<ITableColumn<InventoryPurchaseRequestItemListViewModel>[]> = signal([]);
	protected organizationId: string;
	protected priorityType$: Observable<IRadio[]> = this._sharedWrapperService
		.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_PRIORITY })
		.pipe(
			map(res => {
				const urgentData: IRadio[] = res.map(element => {
					const data: IRadio = {
						value: element.id,
						label: element.value as string,
						status: element.value === InventoryPriorityEnum.NORMAL ? "success" : "danger",
						checked: element.value === this.form.value.meta_data?.pr_details.at(0)?.priority
					};

					return data;
				});

				const data = urgentData.find(element => element.checked) ?? urgentData.at(0);
				this.form.controls.priority_id.setValue(data?.value!);

				return urgentData;
			})
		);
	protected prTypeListApi = (pageConfig: ICommonFilters, search: string) => {
		return this._prTypeEnum$.pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected stockOverviewListApi = (filters: ICommonFiltersV2 | any) => {
		if (isNullOrUndefined(filters.is_active)) {
			filters.is_active = 1;
		}
		filters.department_uuid = [getCurrentDepartment()];
		filters.station_uuid = [getCurrentNursingStation()];
		filters.purchase_request = 1;

		return this._stockTypeEnum$.pipe(
			switchMap(res => {
				filters.stock_type_id = res ?? [];

				return this._inventoryMasterStockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
			})
		);
	};
	protected poTypeListApi = (pageConfig: ICommonFilters, search: string) => {
		return this._sharedWrapperService
			.getEnumType({
				enum_type: EnumTypesApiEnum.INVENTORY_PO_TYPE
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};
	protected purchaseTypeApi = (filters: ICommonFiltersV2 | any) => {
		return this._otherSetupWrapperService.getPurchaseTypeListAutoComplete(filters).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected projectApi = (filters: ICommonFiltersV2 | any) => {
		return this._otherSetupWrapperService.getProjectListAutoComplete(filters).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected staffListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.form.value.created_by_id ? [this.form.value.created_by_id] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = {
			status: true
			// staffIdUlids: this.form.value.created_by_id ? [this.form.value.created_by_id] : []
		};
		return this._staffWrapperService.getOrganizationStaffsForAutocomplete(this.organizationId, pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	private _stockTypeEnum$ = timer(0).pipe(
		switchMap(() => this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.STOCK_TYPE })),
		map(res =>
			res
				.filter(element => element.value === StockTypeEnum.MAIN || element.value === StockTypeEnum.SUB)
				.map(element => element.id)
		),
		shareReplay()
	);
	private _prTypeEnum$ = timer(0).pipe(
		switchMap(() =>
			this._sharedWrapperService.getEnumType({
				enum_type: EnumTypesApiEnum.PR_TYPE
			})
		),
		shareReplay()
	);

	constructor(
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
		private _staffWrapperService: StaffWrapperService,
		private _otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private _inventoryMasterStockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private _cdr: ChangeDetectorRef
	) {
		super();

		this._prTypeEnum$.pipe(this.pickFirstOrUntil()).subscribe(res => {
			const data = res.find(element => element.value === this.form.value.meta_data?.pr_details?.at(0)?.pr_type);
			this.form.controls.pr_type_id.setValue(data?.id ?? res.at(0)?.id);
		});
	}

	ngOnInit() {}

	ngAfterViewInit() {
		setTimeout(() => {
			this._setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	protected onPoTypeChange(data: AutoCompleteOption<any>): void {
		this._sendPoTypeToInfoCards(data);
	}

	private _sendPoTypeToInfoCards(data: AutoCompleteOption<any>): void {
		this.poTypeSelected.emit(data);
	}

	private _setTableConfig() {
		this.columns.set([
			{
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "row_index",
				width: "2%",
				class: "align-middle !text-center"
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_name", {}, "procurement"),
				valueFieldPath: ["inventory_item_name"],
				fieldId: "inventory_item_name",
				width: "15%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("inventory_type", {}, "procurement"),
				valueFieldPath: ["inventory_type", "name"],
				fieldId: "inventory_type",
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("require_qty", {}, "procurement"),
				valueFieldPath: ["required_qty"],
				fieldId: "required_qty",
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("unit_du", {}, "procurement"),
				valueFieldPath: ["unit_du", "unit_english"],
				fieldId: "unit_du",
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("price", {}, "procurement"),
				fieldId: "price",
				width: "10%",
				formatter: (rowData: InventoryPurchaseRequestItemListViewModel, colDef) => {
					return rowData.required_qty * rowData.unit_price;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("vendor_name", {}, "procurement"),
				valueFieldPath: ["vendor_name"],
				fieldId: "vendor_name",
				width: "15%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("vat_type", {}, "procurement"),
				valueFieldPath: ["vat_type", "name"],
				fieldId: "vat_type",
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("vat_percent", {}, "procurement"),
				valueFieldPath: ["vat_charges"],
				fieldId: "vat_charges",
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("note", {}, "procurement"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "8%",
				class: "align-middle"
			}
		]);
	}
}
