import { ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import {
	formatDateTime,
	getCurrentInstitution,
	getEndOfYear,
	getStartOfYear,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IInventoryItemDispenseHistoryFilter } from "@shared/models/interfaces/filters/IInventoryItemDispenseHistoryFilter";
import { InventoryDispenseHistoryViewModel } from "@shared/models/view/inventory-master-inventory-item.view";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { finalize, forkJoin } from "rxjs";

@Component({
	selector: "app-dispense-history",
	templateUrl: "./dispense-history.component.html",
	styleUrl: "./dispense-history.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterInventoryItem" }]
})
export class DispenseHistoryComponent extends BaseComponent implements OnInit {
	@Input() itemId: number;

	public stockList: AutoCompleteOption<any>[] = [];
	public startDateYear = formatDateTime(getStartOfYear(), DAYJS_DATE_FORMAT);
	public endDateYear = getEndOfYear("", DAYJS_DATE_FORMAT);
	public isLoading: boolean = false;
	public columns: ITableColumn<InventoryDispenseHistoryViewModel>[] = [];
	public dispenseHistoryList: InventoryDispenseHistoryViewModel[] = [];
	public totalItems: number;
	public totalDispenseQty: number;

	public dateRangeFilterControl: FormControl<IDateRange | null> = new FormControl({
		begin: formatDateTime(getStartOfYear(), DATE_PAYLOAD_FORMAT),
		end: getEndOfYear("", DATE_PAYLOAD_FORMAT)
	});

	public stockControl: FormControl<number | null> = new FormControl();
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: IInventoryItemDispenseHistoryFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	constructor(
		private inventorymasterInventoryItemService: InventoryMasterInventoryItemWrapperServices,
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private pricePipe: PricePipe,
		private opdWrapperService: OpdWrapperService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.pageConfig.inventory_item_info_id = this.itemId;
		this.pageConfig.dispensing_date = {
			type: "range",
			date_from: this.startDateYear,
			date_to: this.endDateYear
		};
		this.getFiltersDataForItem(this.itemId);
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setFilterConfigSearch();
			this.setTableConfig();
			this.loadDispenseHistoryList();
		}, TABLE_LOAD_DELAY);
	}

	public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadDispenseHistoryList();
	}

	public getFiltersDataForItem(itemId: number) {
		forkJoin([this.inventorymasterInventoryItemService.getStockListByItemId(itemId)])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([stockList]) => {
					this.stockList = stockList;
				}
			});
	}

	public departmentListApi = (pageConfig: ICommonFilters) => {
		pageConfig.q.filters = { parentMsoIdUlid: getCurrentInstitution() };
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	public stockSelected(data: AutoCompleteOption<any>) {
		if (data?.id) {
			this.pageConfig.stock_id = data.id;
		} else {
			delete this.pageConfig.stock_id;
		}
		this.pageConfig.page_no = 1;
		this.loadDispenseHistoryList();
	}

	public departmentChanged(data: AutoCompleteOption<any>) {
		if (data?.id) {
			this.pageConfig.department_id = data.id;
		} else {
			delete this.pageConfig.department_id;
		}
		this.pageConfig.page_no = 1;
		this.loadDispenseHistoryList();
	}

	public dateChanged(data: any) {
		if (data?.begin && data?.end) {
			this.pageConfig.dispensing_date = {
				type: "range",
				date_from: formatDateTime(data?.begin, DAYJS_DATE_FORMAT),
				date_to: formatDateTime(data?.end, DAYJS_DATE_FORMAT)
			};
			this.pageConfig.page_no = 1;
			this.loadDispenseHistoryList();
		}
	}

	public loadDispenseHistoryList() {
		this.isLoading = true;

		this.inventorymasterInventoryItemService
			.getDispenseHistoryList(this.pageConfig)
			.pipe(
				this.pickUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalDispenseQty = response?.total_dispense;
					this.dispenseHistoryList = response.listing?.content ?? [];
					this.totalItems = response.listing?.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadDispenseHistoryList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public pageFilterReset(filterData: IFilterData) {
		this.pageConfig = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on,
			dispensing_date: {
				type: "range",
				date_from: this.startDateYear,
				date_to: this.endDateYear
			}
		};
	}

	private setFilterConfigSearch(): void {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "patient_id_hn",
							displayValue$: this.translocoService.selectTranslate("patient_id_hn", {}, "inventoryMasterInventoryItem"),
							value: "patient_id"
						},
						{
							id: "patient_name",
							displayValue$: this.translocoService.selectTranslate("patient_name", {}, "inventoryMasterInventoryItem"),
							value: "patient_name"
						},
						{
							id: "vn_an",
							displayValue$: this.translocoService.selectTranslate("vn_an", {}, "inventoryMasterInventoryItem"),
							value: "vn_an"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("dispense_date", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["dispense_date"],
				fieldId: "dispense_date",
				width: "110px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispense_time", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["dispense_time"],
				fieldId: "dispense_time",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				width: "110px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("vn_an", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["vn_an"],
				fieldId: "vn_an",
				width: "110px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("address", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["address"],
				fieldId: "address",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("telephone_no", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["telephone_no"],
				fieldId: "telephone_no",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["batch_no"],
				fieldId: "batch_no",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("expire_date", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["expire_date"],
				fieldId: "expire_date",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispense_qty", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["dispense_qty"],
				fieldId: "dispense_qty",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("prescription_note", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["prescription_note"],
				fieldId: "prescription_note",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ordering_doctor", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["ordering_doctor"],
				fieldId: "ordering_doctor",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["department"],
				fieldId: "department",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("station", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["station"],
				fieldId: "station",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("selling_price", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["selling_price"],
				fieldId: "selling_price",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("payment_type", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["payment_type"],
				fieldId: "payment_type",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "inventoryMasterInventoryItem"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "100px"
			}
		];
	}
}
