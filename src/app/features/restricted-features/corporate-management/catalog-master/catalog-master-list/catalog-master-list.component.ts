import { finalize } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { getDefaultErrorHandlerConfig } from "@shared/functions/utility.functions";
import { CorpCatalogMasterViewModel } from "@shared/models/view/corp-catalog-master.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { ViewDrawerComponent } from "../detailed-view/view-drawer/view-drawer.component";

@Component({
	selector: "app-catalog-master-list",
	templateUrl: "./catalog-master-list.component.html",
	styleUrls: ["./catalog-master-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class CatalogMasterListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("viewDrawerComponent") viewDrawerComponent: ViewDrawerComponent;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_CATALOGS);
	public catalogMasterListData: CorpCatalogMasterViewModel[] = [];
	public columns: ITableColumn<CorpCatalogMasterViewModel>[] = [];
	public isLoading = true;
	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private corpCatalogMasterWrapperService: CorpCatalogMasterWrapperService,
		private utilityService: UtilityService,
		private router: Router
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPageV2(this.pageConfig);
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setBreadcrumbV2();
			this.loadCatalogMasterList();
		}, 750);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("catalog_type", {}, "corpCatalogMaster"),
				valueFieldPath: ["catalog_name"],
				fieldId: "catalog_name",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("description", {}, "corporateManagement"),
				valueFieldPath: ["catalog_desc"],
				fieldId: "catalog_desc",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("description_th", {}, "corporateManagement"),
				valueFieldPath: ["catalog_desc_local"],
				fieldId: "catalog_desc_local",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "action",
				width: "3%",
				cellTemplate: this.actionTemplate,
				class: "align-middle",
				pinned: "right",
				fixed: true
			}
		];
	}

	public loadCatalogMasterList() {
		this.isLoading = true;

		this.corpCatalogMasterWrapperService
			.getCatalogMaster(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.catalogMasterListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onViewActionClick(type: CorpCatalogMasterViewModel) {
		this.corpCatalogMasterWrapperService
			.getCatalogMasterById(type.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.viewDrawerComponent.viewModalData = { ...response };
					this.viewDrawerComponent.showEdit = true;
					this.viewDrawerComponent.showDelete = false;
					this.viewDrawerComponent.toggleDrawer();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onEditClicked(row: CorpCatalogMasterViewModel) {
		let path;

		for (const value of Object.values(CATALOG_CONFIG)) {
			if (value.label == row.catalog_name) {
				path = value.key;
			}
		}

		this.router.navigateByUrl(`corporate-management/catalog/details/${row.id}/${path}`);
	}

	public catalogMasterViewActionEvent(event: { actionType: string; viewModalData: CorpCatalogMasterViewModel }) {
		this.viewDrawerComponent.toggleDrawer();
		if (event.actionType == "edit") {
			this.onEditClicked(event.viewModalData);
		}
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadCatalogMasterList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadCatalogMasterList();
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("catalog_config", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("catalog", {}, "breadcrumb"),
					url: "/corporate-management/catalog"
				},
				{
					label: this.translocoService.selectTranslate("catalog_config", {}, "breadcrumb"),
					url: "/corporate-management/catalog"
				},
				{
					label: this.translocoService.selectTranslate("catalog_setting", {}, "breadcrumb"),
					url: "/corporate-management/catalog"
				}
			]
		});
	}
}
