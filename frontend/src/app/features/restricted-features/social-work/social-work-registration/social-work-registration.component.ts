import { finalize, Observable, of, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_LG, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { PatientSearchViewModel } from "../../patient-referral/core/models/views/patient-search.view";
import { PatientReferralWrapperService } from "../../patient-referral/core/services/wrapper/patient-referral-wrapper.service";
import { IHospitalFilters } from "../../setting/core/interfaces/base/IFilters";
import { HospitalWrapperService } from "../../setting/core/services/wrapper/hospital-wrapper.service";
import { TreatmentRightWrapperService } from "../../setting/core/services/wrapper/treatment-right-wrapper.service";
import { PersonnelInformationSearchModalComponent } from "../../setting/shared-modal/personnel-information-search-modal/personnel-information-search-modal.component";
import { CustomBaseComponent } from "../core/components/base/custom-base.component";
import { ISocialWorkFilters } from "../core/interfaces/base/IFilters";
import { SocialWorkViewModel } from "../core/models/views/social-work.view";
import { SocialWorkWrapperService } from "../core/services/wrapper/social-work-wrapper.service";
import { SocialWorkRegisterModalComponent } from "../shared-modal/social-work-register-modal/social-work-register-modal.component";

@Component({
	selector: "app-social-work-registration",
	templateUrl: "./social-work-registration.component.html",
	styleUrls: ["./social-work-registration.component.scss"]
})
export class SocialWorkRegistrationComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("clinicActionTemplate") clinicActionTemplate!: TemplateRef<any>;
	@ViewChild("forwardingPersonTemplate") forwardingPersonTemplate!: TemplateRef<any>;

	dataList: SocialWorkViewModel[] = [];
	referralData: ClinicViewModel[] = [];
	columns: ITableColumn<SocialWorkViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = false;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_CLINIC_LIST);

	statusEnum = StatusEnum;
	masterDataEnum = MasterDataEnum;
	searchHospitalOption: any = [];
	pageConfigHospital: IHospitalFilters = {
		group_by_hospital_enabled: "1"
	};
	pageConfig: ISocialWorkFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE
		// filters: {}
	};

	currentPDFUrl: SafeResourceUrl | null; // NOTE: for print PDF case 3

	formatToThaiDate = formatToThaiDate;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private treatmentRightWrapperService: TreatmentRightWrapperService,
		private socialWorkWrapperService: SocialWorkWrapperService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private domSanitizer: DomSanitizer, // NOTE: for print PDF case 3
		private patientReferralWrapperService: PatientReferralWrapperService,
		private changeDetectorRef: ChangeDetectorRef,
		private translocoService: TranslocoService,
		private hospitalWrapperService: HospitalWrapperService,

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
			this.getHospitalList();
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
							id: "social_number", // เลขที่สังคมสงเคราะห์
							displayValue$: this.translocoService.selectTranslate("เลขที่สังคมสงเคราะห์", {}, "socialWork"),
							value: "social_number"
						},
						// TODO: update search filter to use new employee code to search
						{
							id: "employee_code", // รหัสพนักงาน
							displayValue$: this.translocoService.selectTranslate("รหัสพนักงาน", {}, "socialWork"),
							value: "employee_code"
						},
						{
							id: "patient_code", // รหัสผู้ป่วย
							displayValue$: this.translocoService.selectTranslate("รหัสผู้ป่วย", {}, "socialWork"),
							value: "patient_code"
						},
						{
							id: "name", // ชื่อ/นามสกุล
							displayValue$: this.translocoService.selectTranslate("ชื่อ/นามสกุล", {}, "socialWork"),
							value: "name"
						},
						{
							id: "citizen_id", // เลขที่บัตรประชาชน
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
			}
		];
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
								this.openSocialRegisterModal(
									isEditMode,
									false,
									row,
									response.dataPatientSearch,
									isPersonnelInside,
									isEmployee
								);
							}
						}
					}
				});
		} else {
			this.openSocialRegisterModal(isEditMode, false, row, null, isPersonnelInside, isEmployee);
		}
		// this.hospitalClinicStateService.setClinic(row);
		// this.router.navigate([row.idUlid, "info"], { relativeTo: this.route });
	}

	openSocialRegisterModal(
		isEditMode: boolean,
		isViewMode: boolean,
		modalData: SocialWorkViewModel | null = null,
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
				socialId: modalData?.id,
				patientCode: modalData?.patient_code,
				subMenuFor: "register",
				dataPatientSearch,
				searchHospitalOption: this.searchHospitalOption,
				isPersonnelInside,
				isEmployee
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

	onViewClinicClick(row: ClinicViewModel) {
		// this.hospitalClinicStateService.setClinic(row);
		this.router.navigate([row.idUlid, "info"], { relativeTo: this.route });
	}

	handleFilters(filterData: IFilterData) {
		let keyword = filterData.groupSelectSearch1.searchText;
		let selectedItemId = filterData.groupSelectSearch1.selectedItemId;
		let autocompleteInput1 = filterData.autocompleteInput1 ? filterData.autocompleteInput1.valueOf() : "";
		let autocompleteInput1toString = filterData.autocompleteInput1 ? filterData.autocompleteInput1.toString() : "";
		keyword = setNullIfEmpty(keyword as string);
		selectedItemId = setNullIfEmpty(selectedItemId as string);

		this.pageConfig = {
			...this.pageConfig,
			search_word: keyword ?? "",
			search_in: selectedItemId ?? "",
			group_by_forwarding_person: autocompleteInput1 ? autocompleteInput1toString : ""
		};

		this.handlePageOnFiltersChange(this.pageConfig);
		this.fetchDataList();
	}

	fetchDataList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.socialWorkWrapperService
			.getAllSocialWork(this.pageConfig)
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

	openPdfPreview(row: SocialWorkViewModel) {
		if (!row.print_pdf) return;
		const id = row.id.toString();
		this.isLoading = true;
		this.socialWorkWrapperService
			.getSocialWorkReportPdf(id)
			.pipe(
				this.pickUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.isLoading = false;

					const fileURL = URL.createObjectURL(response);
					window.open(fileURL, "_blank");
				},
				error: err => {
					console.error("An error occurred while fetching PDF:", err);
					this.isLoading = false;
				}
			});
	}

	private getHospitalList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.hospitalWrapperService
			.getAllHospital(this.pageConfigHospital)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.searchHospitalOption = response.items.map(data => ({
						...data,
						id: data.id,
						value: `${data.code} - ${data.title}${data.address ? ` - ${data.address}` : ""}`
					}));
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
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
				columnLabel: of("วันที่ลงทะเบียน"),
				valueFieldPath: ["create_date"],
				fieldId: "create_date",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("เลขที่สังคมสงเคราะห์"),
				valueFieldPath: ["social_number"],
				fieldId: "social_number",
				width: "112px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ประเภทบุคคล"),
				valueFieldPath: ["forwarding_person"],
				cellTemplate: this.forwardingPersonTemplate,
				class: "align-center",
				fieldId: "forwarding_person"
			},
			{
				columnLabel: of("สถานะ"),
				valueFieldPath: ["status"],
				fieldId: "status"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("สังกัด"),
				valueFieldPath: ["division"], // TODO: SCW16 update key สังกัด_text after BE update API
				fieldId: "division"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("รหัสพนักงาน"),
				valueFieldPath: ["employee_code"],
				fieldId: "employee_code",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ชื่อ-นามสกุล"),
				valueFieldPath: ["name"],
				fieldId: "name",
				width: "160px"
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
				columnLabel: of("วันที่เกิดเหตุ"),
				valueFieldPath: ["accident_date"],
				fieldId: "accident_date",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ประเภทอุบัติเหตุ"),
				valueFieldPath: ["accident_type"],
				fieldId: "accident_type",
				width: "112px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("สถานที่เกิดเหตุ"),
				valueFieldPath: ["location"],
				fieldId: "location",
				width: "120px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("สน.ท้องที่เกิดเหตุ"),
				valueFieldPath: ["station"],
				fieldId: "station"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("รายละเอียด"),
				valueFieldPath: ["detail"],
				fieldId: "detail",
				width: "200px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("อาการ"),
				valueFieldPath: ["reason"],
				fieldId: "reason",
				width: "200px"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				pinned: "right"
			}
		];
	}
}
