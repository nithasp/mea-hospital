import { Observable, of, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { CustomBaseComponent } from "../core/components/base/custom-base.component";
import { IHospitalFilters } from "../core/interfaces/base/IFilters";
import { HospitalViewModel } from "../core/models/views/hospital.view";
import { HospitalWrapperService } from "../core/services/wrapper/hospital-wrapper.service";
import { MasterDataWrapperService } from "../core/services/wrapper/master-data-wrapper.service";
import { ConfirmActionModalComponent } from "../shared-modal/confirm-action-modal/confirm-action-modal.component";

import { HospitalFormModalComponent } from "./hospital-form-modal/hospital-form-modal.component";

@Component({
	selector: "app-hospital-information",
	templateUrl: "./hospital-information.component.html",
	styleUrls: ["./hospital-information.component.scss"]
})
export class HospitalInformationComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("clinicActionTemplate") clinicActionTemplate!: TemplateRef<any>;
	@ViewChild("statusReferralTemplate") statusReferralTemplate!: TemplateRef<any>;

	dataList: HospitalViewModel[] = [];
	columns: ITableColumn<HospitalViewModel>[] = [];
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
	statusEnum = StatusEnum;

	pageConfig: IHospitalFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		group_by_hospital_enabled: "0"
	};

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private hospitalWrapperService: HospitalWrapperService,
		private masterDataWrapperService: MasterDataWrapperService,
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

	getHospitalTypes = () => {
		return this.hospitalWrapperService.getHospitalTypes();
	};

	getStatusType = (): Observable<Array<AutoCompleteOption<any>>> => {
		return of([
			{
				id: 1,
				displayValue$: this.translocoService.selectTranslate("Active", {}, "setting"),
				data: null,
				value: "Active"
			},
			{
				id: 2,
				displayValue$: this.translocoService.selectTranslate("Inactive", {}, "setting"),
				data: null,
				value: "Inactive"
			}
		]);
	};

	getFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				isGroupControl: true,
				config: {
					inputType: "text",
					items: [
						{
							id: "hospital_code",
							displayValue$: this.translocoService.selectTranslate("รหัสสถานพยาบาล", {}, "setting"),
							value: "hospital_code"
						},
						{
							id: "hospital_name",
							displayValue$: this.translocoService.selectTranslate("ชื่อสถานพยาบาล", {}, "setting"),
							value: "hospital_name"
						}
					]
				} as IFilterGroupSelectSearchConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.getHospitalTypes.bind(this),
					placeholder$: this.translocoService.selectTranslate("ประเภทสถานพยาบาล", {}, "setting"),
					multiple: true,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as unknown as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT2,
				type: "autocomplete",
				config: {
					dataObs$: this.getStatusType.bind(this),
					placeholder$: this.translocoService.selectTranslate("สถานะการใช้งาน", {}, "setting"),
					multiple: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as unknown as IFilterAutoCompleteConfig
			}
		];
	}

	checkForPreviousFilters() {
		// const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORP_SETUP_CLINIC);
		// if (filterData && filterData.data) {
		// 	this.sessionFilterData = filterData.data;
		// 	this.isFilterEmpty = filterData.isFilterEmpty;
		// } else {
		this.fetchDataList();
		// }
	}

	// loadHospitalDetails() {
	// 	this.unsubscribeSubscriptionList();
	// }

	openHospitalFormModal(isEditMode: boolean, data: HospitalViewModel | null = null) {
		const dialogRef = this.matDialog.open(HospitalFormModalComponent, {
			width: MODAL_WIDTH_SM,
			autoFocus: false,
			data: {
				isEditMode,
				id: data?.id,
				selectedHospital: data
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
	openDeleteDialog(id: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate(
						"Once deleted, the hospital will become inactive and will be Delete from linked entries automatically. Are you sure you want to delete this hospital?",
						{},
						"shared"
					),
					title: this.translocoService.selectTranslate("Delete Hospital", {}, "shared"),
					deleteActionCallback: () => this.deleteHospital(id),
					successMsg: this.translocoService.translate("Hospital Delete successfully", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.fetchDataList();
					}
				}
			});
	}
	openUpdateStatusDialog(id: number, status: number) {
		this.matDialog
			.open(ConfirmActionModalComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					icon: status === 1 ? "warning-rounded" : "redo",
					title: this.translocoService.selectTranslate("Confirm Update Hospital Status", {}, "setting"),
					description: this.translocoService.selectTranslate(
						status === 1
							? "Once confirm, the hospital status will become inactive. Are you sure you want to update this hospital status?"
							: "Once confirm, the hospital status will become active. Are you sure you want to update this hospital status?",
						{},
						"setting"
					),
					confirmButton: {
						text: status === 1 ? "Confirm inactive" : "Confirm active",
						icon: status === 1 ? "warning-rounded" : "redo",
						color: status === 1 ? "warn" : "primary"
					},
					confirmActionCallback: () => this.updateStatusHospital(id, status === 1 ? 2 : 1),
					successMsg: this.translocoService.translate("Hospital Status update successfully", {}, "setting")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.fetchDataList();
					}
				}
			});
	}

	deleteHospital = (id: number) => {
		return this.masterDataWrapperService.deleteHospital(id);
	};
	updateStatusHospital = (id: number, status: number) => {
		return this.masterDataWrapperService.updateStatusHospital(id, status);
	};

	handleFilters(filterData: IFilterData) {
		let keyword = filterData.groupSelectSearch1.searchText;
		let selectedItemId = filterData.groupSelectSearch1.selectedItemId;
		let autocompleteInput1 = filterData.autocompleteInput1 ? filterData.autocompleteInput1.valueOf() : "";
		let autocompleteInput1toString = filterData.autocompleteInput1 ? filterData.autocompleteInput1.toString() : "";
		let status = filterData.autocompleteInput2 ? filterData.autocompleteInput2.valueOf() : "";
		let statusToString = filterData.autocompleteInput2 ? filterData.autocompleteInput2.toString() : "";
		keyword = setNullIfEmpty(keyword as string);
		selectedItemId = setNullIfEmpty(selectedItemId as string);
		this.pageConfig = {
			...this.pageConfig,
			search_word: keyword ?? "",
			search_in: selectedItemId ?? "",
			group_by_hospital_type: autocompleteInput1 ? autocompleteInput1toString : "",
			group_by_hospital_enabled: status ? statusToString : "0"
		};

		this.handlePageOnFiltersChange(this.pageConfig);
		this.fetchDataList();
	}

	fetchDataList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.hospitalWrapperService
			.getAllHospital(this.pageConfig)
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
				columnLabel: of("สถานะการใช้งาน"),
				valueFieldPath: ["enabled"],
				cellTemplate: this.statusReferralTemplate,
				fieldId: "enabled"
			},
			{
				columnLabel: of("รหัสสถานพยาบาล"),
				// columnLabel: this.translocoService.selectTranslate("Referral From", {}, "socialWork"),
				valueFieldPath: ["code"],
				fieldId: "code",
				width: "25%",
				sortable: true
			},
			{
				columnLabel: of("ชื่อสถานพยาบาล"),
				// columnLabel: this.translocoService.selectTranslate("Clinic Name", {}, "socialWork"),
				valueFieldPath: ["title"],
				fieldId: "title",
				width: "25%",
				sortable: true
			},
			{
				columnLabel: of("ประเภทสถานพยาบาล"),
				// columnLabel: this.translocoService.selectTranslate("Clinic Type", {}, "socialWork"),
				valueFieldPath: ["typeName"],
				fieldId: "typeId",
				width: "25%"
			},
			{
				columnLabel: of("ที่อยู่"),
				// columnLabel: this.translocoService.selectTranslate("Clinic Type", {}, "socialWork"),
				valueFieldPath: ["address"],
				fieldId: "address",
				width: "25%"
			},
			{
				columnLabel: of("จำนวนเตียง"),
				// columnLabel: this.translocoService.selectTranslate("Clinic Type", {}, "socialWork"),
				valueFieldPath: ["bedCount"],
				fieldId: "bedCount",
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
