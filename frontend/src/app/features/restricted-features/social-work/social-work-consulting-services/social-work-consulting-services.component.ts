import { of, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_LG, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { formatToThaiDate } from "@shared/functions/date.functions";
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
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { PatientSearchViewModel } from "../../patient-referral/core/models/views/patient-search.view";
import { MasterDataWrapperService } from "../../setting/core/services/wrapper/master-data-wrapper.service";
import { TreatmentRightWrapperService } from "../../setting/core/services/wrapper/treatment-right-wrapper.service";
import { PersonnelInformationSearchModalComponent } from "../../setting/shared-modal/personnel-information-search-modal/personnel-information-search-modal.component";
import { CustomBaseComponent } from "../core/components/base/custom-base.component";
import { ISocialWorkConsultingFilters } from "../core/interfaces/base/IFilters";
import { SocialWorkConsultingViewModel } from "../core/models/views/socialWorkConsulting.view";
import { SocialWorkConsultingWrapperService } from "../core/services/wrapper/social-work-consulting-wrapper.service";
import { SocialWorkRegisterModalComponent } from "../shared-modal/social-work-register-modal/social-work-register-modal.component";

@Component({
	selector: "app-social-work-consulting-services",
	templateUrl: "./social-work-consulting-services.component.html",
	styleUrls: ["./social-work-consulting-services.component.scss"]
})
export class SocialWorkConsultingServicesComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("tableActionTemplate") tableActionTemplate!: TemplateRef<any>;
	@ViewChild("forwardingPersonTemplate") forwardingPersonTemplate!: TemplateRef<any>;

	dataList: SocialWorkConsultingViewModel[] = [];
	columns: ITableColumn<SocialWorkConsultingViewModel>[] = [];
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = false;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_CLINIC_LIST);

	masterDataEnum = MasterDataEnum;

	pageConfig: ISocialWorkConsultingFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		// search_word: "",
		// search_in: "",
		group_by_forwarding_person: "",
		group_by_suggestion_type: ""
	};

	formatToThaiDate = formatToThaiDate;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private socialWorkConsultingWrapperService: SocialWorkConsultingWrapperService,
		private treatmentRightWrapperService: TreatmentRightWrapperService,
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
			this.fetchDataList();
		}, TABLE_LOAD_DELAY);
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC!);
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	getForwardingPerson = () => {
		return this.treatmentRightWrapperService.getRightTypes();
	};
	getSuggestionType = () => {
		return this.masterDataWrapperService.getSuggestionTypes();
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
							id: "name",
							displayValue$: this.translocoService.selectTranslate("ผู้โทรมาปรึกษา", {}, "socialWork"),
							value: "name"
						},
						{
							id: "citizen_id",
							displayValue$: this.translocoService.selectTranslate("เลขที่บัตรประชาชน", {}, "socialWork"),
							value: "citizen_id"
						}
					]
				} as IFilterGroupSelectSearchConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.getForwardingPerson.bind(this),
					placeholder$: this.translocoService.selectTranslate("ประเภทบุคคล", {}, "socialWork"),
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
					dataObs$: this.getSuggestionType.bind(this),
					placeholder$: this.translocoService.selectTranslate("ประเภทค่าบริการ", {}, "socialWork"),
					// multiple: true,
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

	openSearchPatient(isEditMode: boolean, row?: any, isPersonnelInside?: boolean, isEmployee?: boolean) {
		if (!isEditMode && isPersonnelInside) {
			const dialogRef = this.matDialog
				.open(PersonnelInformationSearchModalComponent, {
					autoFocus: false,
					width: MODAL_WIDTH_SM,
					data: {
						isEmployee,
						showDiedWarning: false
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						if (response) {
							if (response.dataPatientSearch) {
								this.openFormModal(isEditMode, false, row, response.dataPatientSearch, isPersonnelInside, isEmployee);
							}
						}
					}
				});
		} else {
			this.openFormModal(isEditMode, false, row, null, isPersonnelInside, isEmployee);
		}
		// this.hospitalClinicStateService.setClinic(row);
		// this.router.navigate([row.idUlid, "info"], { relativeTo: this.route });
	}

	openFormModal(
		isEditMode: boolean,
		isViewMode: boolean,
		modalData: SocialWorkConsultingViewModel | null = null,
		dataPatientSearch?: PatientSearchViewModel | null,
		isPersonnelInside?: boolean,
		isEmployee?: boolean
	) {
		const dialogRef = this.matDialog.open(SocialWorkRegisterModalComponent, {
			width: MODAL_WIDTH_LG,
			autoFocus: false,
			data: {
				isEditMode,
				isViewMode,
				consultingId: modalData?.id,
				patientCode: modalData?.patient_code,
				subMenuFor: "consulting",
				dataPatientSearch,
				isPersonnelInside,
				isEmployee
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.fetchDataList();
				}
			});
	}

	handleFilters(filterData: IFilterData) {
		console.log("filterData==>", filterData);
		let keyword = filterData.groupSelectSearch1.searchText;
		let selectedItemId = filterData.groupSelectSearch1.selectedItemId;
		let autocompleteInput1 = filterData.autocompleteInput1 ? filterData.autocompleteInput1.valueOf() : "";
		let autocompleteInput1toString = filterData.autocompleteInput1 ? filterData.autocompleteInput1.toString() : "";
		let autocompleteInput2 = filterData.autocompleteInput2 ? filterData.autocompleteInput2.valueOf() : "";
		let autocompleteInput2toString = filterData.autocompleteInput2 ? filterData.autocompleteInput2.toString() : "";
		keyword = setNullIfEmpty(keyword as string);
		selectedItemId = setNullIfEmpty(selectedItemId as string);

		this.pageConfig = {
			...this.pageConfig,
			search_word: keyword ?? "",
			search_in: selectedItemId ?? "",
			group_by_forwarding_person: autocompleteInput1 ? autocompleteInput1toString : "",
			group_by_suggestion_type: autocompleteInput2 ? autocompleteInput2toString : ""
		};

		this.handlePageOnFiltersChange(this.pageConfig);
		this.fetchDataList();
	}

	fetchDataList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.socialWorkConsultingWrapperService
			.getAllSocialWorkConsulting(this.pageConfig)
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
				type: "sequence",
				class: "align-center"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("วันที่ให้คำปรึกษา"),
				valueFieldPath: ["suggestion_date"],
				fieldId: "suggestion_date",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ผู้โทรมาปรึกษา"),
				valueFieldPath: ["name"],
				fieldId: "name",
				width: "160px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ประเภทบุคคล"),
				valueFieldPath: ["forwarding_person"],
				cellTemplate: this.forwardingPersonTemplate,
				fieldId: "personType",
				class: "align-center"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("เลขที่บัตรประชาชน"),
				valueFieldPath: ["citizen_id"],
				fieldId: "citizen_id",
				width: "140px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ประเภทค่าบริการ"),
				valueFieldPath: ["suggestion_type_name"],
				fieldId: "suggestion_type_name",
				width: "128px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ค่าบริการ"),
				valueFieldPath: ["amount"],
				fieldId: "amount"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("เรื่องที่ให้คำปรึกษา"),
				valueFieldPath: ["detail"],
				fieldId: "detail",
				width: "160px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("วันที่บันทึก"),
				valueFieldPath: ["created_date"],
				fieldId: "created_date",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ผู้บันทึก"),
				valueFieldPath: ["created_name"],
				fieldId: "created_name",
				width: "160px"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.tableActionTemplate,
				pinned: "right"
			}
		];
	}
}
