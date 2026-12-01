import { Observable, of, Subscribable } from "rxjs";

import { AfterViewInit, Component, EventEmitter, OnInit, Output, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { PayerCompanyContractMgtItemViewModel } from "@shared/models/view/payer-company-contract-mgmt.view";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-company-management-view",
	templateUrl: "./company-management-view.component.html",
	styleUrls: ["./company-management-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerType" }]
})
export class CompanyManagementViewComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("companyContractDrawer") itemDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: any }> = new EventEmitter<{
		actionType: string;
		viewModalData: any;
	}>();

	constructor(private translocoService: TranslocoService) {
		super();
	}

	ngOnInit(): void {
		this.setFilterConfig();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public statusEnum = StatusEnum;
	public viewModalData: PayerCompanyContractMgtItemViewModel;
	public showEdit: boolean = true;
	public showDelete: boolean = false;
	public selectedMenuTab: number = 0;
	filterConfigSearch: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	columns: any = [];
	pageNumber: any;
	isLoading: boolean;
	totalItems$: Observable<number> | Subscribable<number> | Promise<number>;
	totalItems: number;

	public menuTabList: IInnerSideMenuList[] = [
		{
			title: this.translocoService.selectTranslate("Infomation", {}, "payerType"),
			link: "/payer-type/company-contract-management",
			isDynamic: false
		},
		{
			title: this.translocoService.selectTranslate("Employee List", {}, "payerType"),
			link: "/payer-type/company-contract-management",
			isDynamic: false,
			isDisabled: true
		},
		{
			title: this.translocoService.selectTranslate("Corporate Plan", {}, "payerType"),
			link: "/payer-type/company-contract-management",
			isDynamic: false,
			isDisabled: true
		}
	];

	public selectMenu(menu: any) {
		this.selectedMenuTab = this.menuTabList.indexOf(menu);
	}

	public toggleDrawer() {
		this.itemDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}

	handleFiltersSearch(filterData: IFilterData) {
		const filters: any = {};
		this.pageConfig.q.filters = {};

		const searchText = filterData.groupSelectSearch1.searchText;
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("Employee ID"),
				valueFieldPath: ["employeeID"],
				fieldId: "employeeID",
				width: "10%"
			},
			{
				columnLabel: of("Employee Name"),
				valueFieldPath: ["employee"],
				fieldId: "employee",
				width: "20%"
			},
			{
				columnLabel: of("Sex"),
				valueFieldPath: ["sex"],
				fieldId: "sex",
				width: "5%"
			},
			{
				columnLabel: of("Date of Birth"),
				valueFieldPath: ["dateOfBirth"],
				fieldId: "dateOfBirth",
				width: "15%"
			},
			{
				columnLabel: of("Age"),
				valueFieldPath: ["age"],
				fieldId: "age",
				width: "5%"
			},
			{
				columnLabel: of("Contact No."),
				valueFieldPath: ["contactNumber"],
				fieldId: "contactNumber",
				width: "15%"
			},
			{
				columnLabel: of("Email"),
				valueFieldPath: ["email"],
				fieldId: "email",
				width: "18%"
			},
			{
				columnLabel: of("Start Date"),
				valueFieldPath: ["startDate"],
				fieldId: "startDate",
				width: "12%"
			}
		];
	}

	public setFilterConfig() {
		this.filterConfigSearch = [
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
							id: "employee_id",
							displayValue$: this.translocoService.selectTranslate("Employee ID", {}, "payerType"),
							value: "employee_id"
						},
						{
							id: "employee_name",
							displayValue$: this.translocoService.selectTranslate("Employee Name", {}, "payerType"),
							value: "employee_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadList();
	}

	loadList() {
		this.unsubscribeSubscriptionList();
	}

	public menuTabChanged(tabIndex: number) {
		this.selectedMenuTab = tabIndex;
	}
}
