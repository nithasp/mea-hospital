import { Observable, tap } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { QueueSystemHttpService } from "@shared/services/local-services/http/queue-system.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { IGetmonitordata } from "../models/interfaces/IGetmonitor";
import { MonitorViewModel } from "../models/views/monitor.view";

@Component({
	selector: "app-queue-system",
	templateUrl: "./queue-system.component.html",
	styleUrls: ["./queue-system.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "queue" }]
})
export class QueueSystemComponent extends BaseComponent implements OnInit {
	// top content filter
	filterConfig: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	isFilterEmpty: boolean = true;
	listingTileEnum = ListingTileEnum;

	isLoading = false;
	// pagination and item per page
	totalItems$: Observable<number>;
	totalItems: number = 0;
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	// data table
	columns: ITableColumn<MonitorViewModel>[] = [];
	data: MonitorViewModel[] = [];
	dataShow: MonitorViewModel[] = [];

	constructor(
		private route: ActivatedRoute,
		private translocoService: TranslocoService,
		private router: Router,
		private QueueSystemHttpService: QueueSystemHttpService
	) {
		super();
	}

	// set page on start
	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	ngOnInit() {
		this.loadDataMonitor();
		this.setFilterConfig();
		this.setTableConfig();
	}

	// load data form api to show on table
	loadDataMonitor() {
		this.QueueSystemHttpService.getMonitorSetting()
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe((response: any) => {
				if (response) {
					const data = response?.data.map((item: IGetmonitordata, index: number) =>
						MonitorViewModel.mapFromHttpModel(item, index + 1)
					);
					this.data = data;
					this.totalItems = data.length;
					this.dataShow = this.paginationData;
				}
			});
	}
	loadDataMonitorOnSort(direction: string, active: string) {
		this.QueueSystemHttpService.getMonitorSetting()
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe((response: any) => {
				if (response) {
					let data = [];

					if (active === "id") {
						if (direction === "asc") {
							data = response?.data.sort((a: any, b: any) => (a.mnt_id > b.mnt_id ? 1 : -1));
						} else {
							data = response?.data.sort((a: any, b: any) => b.mnt_id.localeCompare(a.mnt_id));
						}
					}
					if (active === "template") {
						if (direction === "asc") {
							data = response?.data.sort((a: any, b: any) => a.mnt_config?.template - b.mnt_config?.template);
						} else {
							data = response?.data.sort((a: any, b: any) => b.mnt_config?.template - a.mnt_config?.template);
						}
					}
					const dataShow = data.map((item: IGetmonitordata, index: number) =>
						MonitorViewModel.mapFromHttpModel(item, index + 1)
					);
					this.data = dataShow;
					this.dataShow = this.paginationData;
				}
			});
	}

	// function filters on top
	handleFilters(filterData: IFilterData) {
		const { searchText, selectedItemId } = filterData.groupSelectSearch1;
		if (searchText) {
			// search by id monitor
			if (selectedItemId === "id") {
				const found = this.data.filter(i => i.idMonitor.toLowerCase().includes(searchText.toString().toLowerCase()));
				this.data = found;
				this.totalItems = found.length;
				this.dataShow = this.paginationData;
			}
			// serach by template
			if (selectedItemId === "template") {
				const found = this.data.filter(i => i.template === parseInt(searchText.toString()));
				this.data = found;
				this.totalItems = found.length;
				this.dataShow = this.paginationData;
			}
			// else to load default data
		} else {
			this.loadDataMonitor();
		}
	}

	// set filter
	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					items: [
						{
							id: "id",
							displayValue$: this.translocoService.selectTranslate("ID Monitor", {}, "queue"),
							value: "id"
						},
						{
							id: "template",
							displayValue$: this.translocoService.selectTranslate("Template", {}, "queue"),
							value: "template"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	// function on button setting in table
	addEditSetting(element?: MonitorViewModel) {
		if(element) this.QueueSystemHttpService.setMonitor(element);
		this.navigateFromListingWithPageState(this.router, element ? [element.id, "edit"] : ["add"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	// function change page on table footer
	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.dataShow = this.paginationData;
	}
	get paginationData(): any[] {
		const startIndex = ((this.pageConfig.page as number) - 1) * ((this.pageConfig.q.pageSize as number) || 15);
		const endIndex = startIndex + ((this.pageConfig.q.pageSize as number) || 15);
		return this.data.slice(startIndex, endIndex);
	}
	// sort data in columns
	sortChanged(data: Sort) {
		const { active, direction } = data;

		if (direction) {
			// sort data
			this.loadDataMonitorOnSort(direction, active);
		} else {
			// else load data default
			this.loadDataMonitor();
		}
		// this.setSortFields(this.pageConfig, data);
	}

	// function set columns on table
	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("No.", {}, "queue"),
				valueFieldPath: ["runnumber"],
				fieldId: "index",
				width: "3%",
				showExpand: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("ID Monitor", {}, "queue"),
				valueFieldPath: ["idMonitor"],
				fieldId: "id",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Template", {}, "queue"),
				valueFieldPath: ["template"],
				fieldId: "template",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Setting", {}, "queue"),
				valueFieldPath: null,
				fieldId: "action",
				width: "1%"
			}
		];
	}

	functionChecktemplate(valueTemplate: number): boolean {
		return valueTemplate === 1 || valueTemplate === 2;
	}

	showMonitor(row: any) {
		const monitorId = row.id;
		const template = row.template;
		const url = this.router.serializeUrl(
			this.router.createUrlTree([`/queue-monitors/${monitorId}`], {
				queryParams: { template: template }
			})
		);
		window.open(url, "_blank");
	}
}
