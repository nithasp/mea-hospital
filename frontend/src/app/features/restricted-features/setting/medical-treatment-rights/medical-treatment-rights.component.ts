import { Observable, of, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { CustomBaseComponent } from "../core/components/base/custom-base.component";
import { IReferralWelfare } from "../core/interfaces/base/IFilters";
import { MedicalTreatmentRightViewModel } from "../core/models/views/medicalTreatmentRight.view";
import { TreatmentRightWrapperService } from "../core/services/wrapper/treatment-right-wrapper.service";

import { TreatmentRightsFormModalComponent } from "./treatment-rights-form-modal/treatment-rights-form-modal.component";

@Component({
	selector: "app-medical-treatment-rights",
	templateUrl: "./medical-treatment-rights.component.html",
	styleUrls: ["./medical-treatment-rights.component.scss"]
})
export class MedicalTreatmentRightsComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("clinicActionTemplate") clinicActionTemplate!: TemplateRef<any>;

	dataList: MedicalTreatmentRightViewModel[] = [];
	columns: ITableColumn<MedicalTreatmentRightViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = false;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_CLINIC_LIST);

	masterDataEnum = MasterDataEnum;

	pageConfig: IReferralWelfare = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE
		// filters: {}
	};

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private treatmentRightWrapperService: TreatmentRightWrapperService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private translocoService: TranslocoService,

		// new add
		private matDialog: MatDialog
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPage(this.pageConfig);
		this.checkPermissions();
		this.getFilterConfig();
		this.checkForPreviousFilters();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC!);
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	getFilterConfig() {
		this.filterConfig = [];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORP_SETUP_CLINIC);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.fetchDataList();
		}
	}

	openTreatmentRightsFormModal(isEditMode: boolean, modalData: MedicalTreatmentRightViewModel | null = null) {
		const dialogRef = this.matDialog.open(TreatmentRightsFormModalComponent, {
			width: MODAL_WIDTH_SM,
			autoFocus: false,
			data: {
				isEditMode,
				id: modalData?.id,
				selectedTreatmentRights: modalData
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.fetchDataList();
					}
				}
			});
	}

	onDeleteTreatmentRightClick(row: MedicalTreatmentRightViewModel) {
		// TODO: remove delete function after confirm from client
	}

	handleFilters(filterData: IFilterData) {
		this.fetchDataList();
	}

	fetchDataList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.treatmentRightWrapperService
			.getAllTreatmentRight(this.pageConfig)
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

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.fetchDataList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.fetchDataList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "index",
				width: "3%",
				type: "sequence"
			},
			{
				columnLabel: of("สิทธิ"),
				// columnLabel: this.translocoService.selectTranslate("Right", {}, "setting"),
				valueFieldPath: ["rightName"],
				fieldId: "id",
				width: "25%",
				sortable: true
			},
			{
				columnLabel: of("ประเภทสิทธิ"),
				// columnLabel: this.translocoService.selectTranslate("Type Right", {}, "setting"),
				valueFieldPath: ["typeRightName"],
				fieldId: "title",
				width: "25%",
				sortable: true
			},
			{
				columnLabel: of("ยอดเงิน"),
				// columnLabel: this.translocoService.selectTranslate("amount", {}, "setting"),
				valueFieldPath: ["amount"],
				fieldId: "msoCategory",
				width: "25%"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				width: "200px",
				cellTemplate: this.clinicActionTemplate,
				pinned: "right"
			}
		];
	}
}
