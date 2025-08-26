import { Observable, of, switchMap, tap } from "rxjs";
import { finalize } from "rxjs/operators";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { SeedConfigurationViewModel } from "@shared/models/view/seed-configuration.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { SeedConfigurationWrapperService } from "@shared/services/local-services/wrapper/seed-configuration-wrapper.service";
import { IChipStatus } from "@ui/chips/chips.interfaces";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { DialogBasicWrapperComponent } from "../../../design-system/modal-demo/dialog-demo-wrapper/dialog-wrapper-demo.component";

@Component({
	selector: "app-seed-configuration",
	templateUrl: "./seed-configuration-list.component.html",
	styleUrls: ["./seed-configuration-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSetup" }]
})
export class SeedConfigurationListComponent extends BaseComponent implements AfterViewInit, OnInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("seedConfigurationActionTemplate")
	seedConfigurationActionTemplate!: TemplateRef<any>;

	errorHandlerConfig: any;

	columns: ITableColumn<SeedConfigurationViewModel>[] = [];
	hasWriteAccess = false;
	pageNumber: number;
	isLoading: any;
	isFilterEmpty: any;
	companyDetails: CompanyViewModel;
	totalItems$: Observable<number>;
	totalItems: number = 0;
	private action: any;
	seedConfigurationList: SeedConfigurationViewModel[] = [
		{
			idUlid: "ewrw345e",
			systemTagTypeValue: "test2",
			systemTagTypeId: 123,
			displayIdConfiguration: "hyjr",
			templateIdConfiguration: "AWera",
			resetFrequency: 346,
			isActive: false,
			title: "test title",
			resetFrequencyUnit: 2342
		}
	];
	seedConfigurationStatus: IChipStatus[] = [
		{ id: true, value: this.translocoService.selectTranslate("Active", {}, "corpSetup"), status: "active" },
		{ id: false, value: this.translocoService.selectTranslate("Inactive", {}, "corpSetup"), status: "inactive" }
	];

	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	constructor(
		private router: Router,
		private matDialog: MatDialog,
		private route: ActivatedRoute,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private changeDetectorRef: ChangeDetectorRef,
		private authenticationService: AuthenticationService,
		private companyWrapperService: CompanyWrapperService,
		private seedConfigurationWrapperService: SeedConfigurationWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.checkPermissions();
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].SEED_CONFIGURATION
		);
	}
	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	loadSeedConfiguration() {
		this.isLoading = true;
		this.totalItems$ = this.seedConfigurationWrapperService
			.getSeedConfigurationCount(this.pageConfig)
			.pipe(tap(count => (this.totalItems = count)));

		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					this.companyDetails = response;
					return this.seedConfigurationWrapperService.getSeedConfigurationList(
						this.companyDetails.idUlid,
						this.pageConfig
					);
				}),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.seedConfigurationList = response.items;
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadSeedConfiguration();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadSeedConfiguration();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Title"),
				valueFieldPath: ["title"],
				fieldId: "title",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Template Id Configuration"),
				valueFieldPath: ["templateIdConfiguration"],
				fieldId: "templateIdConfiguration",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Display Id Configuration"),
				valueFieldPath: ["displayIdConfiguration"],
				fieldId: "displayIdConfiguration",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("System Tag Type"),
				valueFieldPath: ["systemTagTypeValue"],
				fieldId: "systemTagType",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "shared"),
				valueFieldPath: null,
				fieldId: "isActive",
				width: "140px",
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.seedConfigurationActionTemplate,
				pinned: "right",
				width: "50px",
				class: "align-right"
			}
		];
	}

	onAddSeedConfiguration() {
		this.navigateFromListingWithPageState(this.router, ["add"], this.pageConfig.page, { relativeTo: this.route });
	}

	openSeedConfigurationModal(isEditMode: boolean, seedConfiguration: SeedConfigurationViewModel | null = null) {
		this.navigateFromListingWithPageState(this.router, [seedConfiguration?.idUlid, "edit"], this.pageConfig.page, {
			relativeTo: this.route
		});
	}

	onActionButton(team: SeedConfigurationViewModel | null = null, index: number, isEditMode = true) {
		this.navigateFromListingWithPageState(
			this.router,
			isEditMode ? [team?.idUlid, "edit"] : [team?.idUlid, "view"],
			this.pageConfig.page,
			{
				relativeTo: this.route
			}
		);
	}

	openDeleteModal(row: SeedConfigurationViewModel) {
		const dialogRef = this.matDialog.open(DialogBasicWrapperComponent, {
			autoFocus: false,
			width: "px"
		});
		dialogRef.componentInstance.description = this.translocoService.translate(
			"Are you sure you want to delete this Seed Configuration?",
			{},
			"corpSetup"
		);
		dialogRef.componentInstance.title = this.translocoService.translate("Delete Seed Configuration", {}, "corpSetup");
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: "cancel" | "delete") => {
					if (response === "delete") {
						this.seedConfigurationWrapperService
							.deleteSeedConfiguration(this.companyDetails.idUlid, row.idUlid)
							.pipe(this.pickFirstOrUntil())
							.subscribe({
								next: response => {
									this.loadSeedConfiguration();
									const message = this.translocoService.translate(
										"Seed Configuration deleted successfully",
										{},
										"corpSetup"
									);
									this.utilityService.showSnackBarCloseLabel(message);
								}
							});
					}
				}
			});
	}
}
