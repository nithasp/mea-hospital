import { Observable, of, tap } from "rxjs";
import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router, ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { CustomBaseComponent } from "../../../setting/core/components/base/custom-base.component";
import { IHealthComunityFilters } from "../../../setting/core/interfaces/base/IFilters";
import { IStatus } from "../../core/interfaces/http/IStatus";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { MemberLevelListModel } from "../../core/views/memberLevelList.view";

@Component({
	selector: "app-manage-member-level",
	templateUrl: "./manage-member-level.component.html",
	styleUrls: ["./manage-member-level.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class ManageMemberLevelComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	dataList: MemberLevelListModel[] = [];
	columns: any;
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;

	isLoading = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(
		ErrorHandlerEnum.SOCIAL_WORK_HEALTHCARE_CENTER_SETTING_MANAGE_MEMBER_LEVEL
	);

	statusEnum = StatusEnum;
	pageConfig: IHealthComunityFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		search_word: "",
		search_in: ""
	};

	tabs: ITab[] = [];

	constructor(
		private router: Router,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private healthCareWrapperService: HealthCareWrapperService,
		private route: ActivatedRoute
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPage(this.pageConfig);
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.fetchDataList();
		}, TABLE_LOAD_DELAY);
	}


	handleClickEditDetail(row: MemberLevelListModel) {
		this.router.navigate([`edit/${row.id}`], { relativeTo: this.route });
	}

	fetchDataList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.healthCareWrapperService
			.getSettingMemberLevelList(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.dataList = response.items;
					this.totalItems = response.total_record ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: null,
				fieldId: "index",
				width: "50px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("level_name", {}, "healthPromotion"),
				valueFieldPath: ["name"],
				fieldId: "name",
				width: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Detail", {}, "healthPromotion"),
				valueFieldPath: ["detail"],
				fieldId: "detail",
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.actionTemplate,
				pinned: "right",
				width: "50px"
			}
		];
	}

}
