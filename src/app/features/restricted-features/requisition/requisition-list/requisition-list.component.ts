import { finalize, Observable, of, tap } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { SafeResourceUrl } from "@angular/platform-browser";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_LG, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { RequisitionTypeEnum } from "@shared/enums/requisition.enum";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, numberToCurrency, setNullIfEmpty } from "@shared/functions/utility.functions";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { PatientSearchViewModel } from "../../patient-referral/core/models/views/patient-search.view";
import { CustomBaseComponent } from "../../setting/core/components/base/custom-base.component";
import { IHospitalFilters, IRequisitionFilters } from "../../setting/core/interfaces/base/IFilters";
import { DeviceViewModel } from "../../setting/core/models/views/device.view";
import { DiseaseViewModel } from "../../setting/core/models/views/disease.view";
import { HospitalWrapperService } from "../../setting/core/services/wrapper/hospital-wrapper.service";
import { MasterDataWrapperService } from "../../setting/core/services/wrapper/master-data-wrapper.service";
import { TreatmentRightWrapperService } from "../../setting/core/services/wrapper/treatment-right-wrapper.service";
import { PersonnelInformationSearchModalComponent } from "../../setting/shared-modal/personnel-information-search-modal/personnel-information-search-modal.component";
import { SocialWorkViewModel } from "../../social-work/core/models/views/social-work.view";
import { SocialWorkWrapperService } from "../../social-work/core/services/wrapper/social-work-wrapper.service";
import { RequisitionWrapperService } from "../core/services/wrapper/requisition-wrapper.service";
import { RequisitionViewModel } from "../core/views/requisition.view";
import { RequisitionRecordFormModalComponent } from "../modals/requisition-record-form-modal/requisition-record-form-modal.component";

@Component({
	selector: "app-requisition-list",
	templateUrl: "./requisition-list.component.html",
	styleUrls: ["./requisition-list.component.scss"]
})
export class RequisitionListComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("clinicActionTemplate") clinicActionTemplate!: TemplateRef<any>;
	@ViewChild("forwardingPersonTemplate") forwardingPersonTemplate!: TemplateRef<any>;

	dataList: RequisitionViewModel[] = [];
	referralData: ClinicViewModel[] = [];
	columns: ITableColumn<RequisitionViewModel>[] = [];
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
	requisitionTypeEnum = RequisitionTypeEnum;
	masterDataEnum = MasterDataEnum;
	searchHospitalOption: any = [];
	diseaseOption: DiseaseViewModel[];
	devicesOption: DeviceViewModel[];
	pageConfigHospital: IHospitalFilters = {
		group_by_hospital_enabled: "1"
	};
	pageConfig: IRequisitionFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		group_by_forwarding_person: "",
		group_by_relationships: "",
		group_by_requisition: "",
		search_word: "",
		search_in: ""
		// filters: {}
	};

	currentPDFUrl: SafeResourceUrl | null; // NOTE: for print PDF case 3
	numberToCurrency = numberToCurrency;
	formatToThaiDate = formatToThaiDate;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private treatmentRightWrapperService: TreatmentRightWrapperService,
		private socialWorkWrapperService: SocialWorkWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private hospitalWrapperService: HospitalWrapperService,
		private requisitionWrapperService: RequisitionWrapperService,
		private masterDataWrapperService: MasterDataWrapperService,
		// new add
		private matDialog: MatDialog
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPage(this.pageConfig);
		// this.fetchDataList();
		this.checkPermissions();
		this.getFilterConfig();
		this.checkForPreviousFilters();

		this.fetchDiseaseOptionMasterData();
		this.fetchDevicesOptionMasterData();
	}

	fetchDiseaseOptionMasterData() {
		this.masterDataWrapperService.getDiseaseList().subscribe({
			next: response => {
				this.diseaseOption = response;
			}
		});
	}

	fetchDevicesOptionMasterData() {
		this.masterDataWrapperService.getAllDevice().subscribe({
			next: response => {
				this.devicesOption = response.items;
			}
		});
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

	getRelationship = () => {
		return this.hospitalWrapperService.getRelationship();
	};

	getRequisitionType = (): Observable<Array<AutoCompleteOption<any>>> => {
		return of([
			{
				id: 1,
				displayValue$: this.translocoService.selectTranslate("OPD", {}, "patientReferral"),
				data: null,
				value: 1
			},
			{
				id: 2,
				displayValue$: this.translocoService.selectTranslate("OPD (นอกเวลา)", {}, "patientReferral"),
				data: null,
				value: 2
			},
			{
				id: 3,
				displayValue$: this.translocoService.selectTranslate("IPD", {}, "patientReferral"),
				data: null,
				value: 3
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
						// TODO: update search filter to use new employee code to search
						{
							id: "employee_id", // รหัสพนักงาน
							displayValue$: this.translocoService.selectTranslate("รหัสพนักงาน", {}, "socialWork"),
							value: "employee_id"
						},

						{
							id: "name", // ชื่อ/นามสกุล
							displayValue$: this.translocoService.selectTranslate("ชื่อ/นามสกุล", {}, "socialWork"),
							value: "name"
						}
					]
				} as IFilterGroupSelectSearchConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.getRequisitionType.bind(this),
					placeholder$: this.translocoService.selectTranslate("ประเภทใบเบิก", {}, "socialWork"),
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
					dataObs$: this.getRelationship.bind(this),
					placeholder$: this.translocoService.selectTranslate("ความสัมพันธ์", {}, "socialWork"),
					multiple: true,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as unknown as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT3,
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

	openSearchPatient(mode: string, row?: any, requisitionType?: string) {
		const dialogRef = this.matDialog
			.open(PersonnelInformationSearchModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					showDiedWarning: true
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						if (response.dataPatientSearch) {
							this.openRequisitionRegisterModal(mode, row, response.dataPatientSearch, requisitionType);
						}
					}
				}
			});

		// this.hospitalClinicStateService.setClinic(row);
		// this.router.navigate([row.idUlid, "info"], { relativeTo: this.route });
	}

	openRequisitionRegisterModal(
		mode: string,
		modalData: any,
		dataPatientSearch?: PatientSearchViewModel | null,
		requisitionType?: string
	) {
		const dialogRef = this.matDialog.open(RequisitionRecordFormModalComponent, {
			width: MODAL_WIDTH_LG,
			autoFocus: false,
			data: {
				mode,
				requisitionId: modalData?.id,
				requistionModalData: modalData,
				dataPatientSearch,
				searchHospitalOption: this.searchHospitalOption,
				requisitionType,
				diseaseOption: this.diseaseOption,
				devicesOption: this.devicesOption,
				isEmployee: dataPatientSearch?.patient.forwarding_person === 1 || modalData?.patient_forwarding_person === 1,
				isInvoice: modalData && modalData.referralNote_id ? modalData.referralNote_id !== 0 : false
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
		let autocompleteInput2 = filterData.autocompleteInput2 ? filterData.autocompleteInput2.valueOf() : "";
		let autocompleteInput2toString = filterData.autocompleteInput2 ? filterData.autocompleteInput2.toString() : "";
		let autocompleteInput3 = filterData.autocompleteInput3 ? filterData.autocompleteInput3.valueOf() : "";
		let autocompleteInput3toString = filterData.autocompleteInput3 ? filterData.autocompleteInput3.toString() : "";
		keyword = setNullIfEmpty(keyword as string);
		selectedItemId = setNullIfEmpty(selectedItemId as string);

		this.pageConfig = {
			...this.pageConfig,
			search_word: keyword ?? "",
			search_in: selectedItemId ?? "",
			group_by_requisition: autocompleteInput1 ? autocompleteInput1toString : "",
			group_by_relationships: autocompleteInput2 ? autocompleteInput2toString : "",
			group_by_forwarding_person: autocompleteInput3 ? autocompleteInput3toString : ""
		};

		this.handlePageOnFiltersChange(this.pageConfig);
		this.fetchDataList();
	}

	fetchDataList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.requisitionWrapperService
			.getAllRequisitionList(this.pageConfig)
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
					this.getHospitalList();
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
		if (row.infringe === false) return;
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
				valueFieldPath: ["created_date"],
				fieldId: "created_date",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("วันที่รับเอกสาร"),
				valueFieldPath: ["doc_receive_date"],
				fieldId: "doc_receive_date",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ประเภทบุคคล"),
				valueFieldPath: ["patient_forwarding_person"],
				fieldId: "patient_forwarding_person",
				class: "align-center"
			},
			{
				columnLabel: of("ความสัมพันธ์"),
				valueFieldPath: ["patient_relationship_text"],
				fieldId: "patient_relationship_text",
				width: "112px"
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
				columnLabel: of("ชื่อ-นามสกุลของผู้ป่วย"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				width: "160px"
			},
			// {
			// 	// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
			// 	columnLabel: of("ศูนย์ต้นทุน"),
			// 	valueFieldPath: [""],
			// 	fieldId: ""
			// 	// width: "20%"
			// },
			// {
			// 	// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
			// 	columnLabel: of("เลขที่บัตรประชาชน"),
			// 	valueFieldPath: ["citizen_id"],
			// 	fieldId: "citizen_id"
			// 	// width: "20%"
			// },
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("โรงพยาบาล"),
				valueFieldPath: ["hospital_name"],
				fieldId: "hospital_name",
				width: "160px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ประเภท รพ."),
				valueFieldPath: ["hospital_type"],
				fieldId: "hospital_type",
				width: "112px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("วันที่เข้า รพ."),
				valueFieldPath: ["admitted_date"],
				fieldId: "admitted_date",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("วันที่ออก รพ./ใบเสร็จ"),
				valueFieldPath: ["discharged_date"],
				fieldId: "discharged_date",
				width: "96px"
			},
			// {
			// 	// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
			// 	columnLabel: of("ประเภทผู้ป่วย"),
			// 	valueFieldPath: ["detail"],
			// 	fieldId: "detail"
			// 	// width: "20%"
			// },
			// {
			// 	// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
			// 	columnLabel: of("สาเหตุการไปรักษา"),
			// 	valueFieldPath: ["reason"],
			// 	fieldId: "reason"
			// 	// width: "20%"
			// },
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ค่าใช้จ่ายในใบเบิก"),
				valueFieldPath: ["sum_amount"],
				fieldId: "sum_amount",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("จำนวนที่เบิกได้"),
				valueFieldPath: ["expense_account"],
				fieldId: "expense_account",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ค่าแพทย์"),
				valueFieldPath: ["doctor_fees"],
				fieldId: "doctor_fees",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ค่าบริการรพฟ."),
				valueFieldPath: ["service_fees"],
				fieldId: "service_fees",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ค่าล้างไต"),
				valueFieldPath: ["sum_dialysis"],
				fieldId: "sum_dialysis",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ค่าทันตกรรม"),
				valueFieldPath: ["dentistry_amount"],
				fieldId: "dentistry_amount",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("อัพเดตข้อมูลล่าสุด"),
				valueFieldPath: ["updatedDate"],
				fieldId: "updatedDate",
				width: "96px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("ผู้บันทึก"),
				valueFieldPath: ["admin"],
				fieldId: "admin",
				width: "160px"
			},
			{
				// columnLabel: this.translocoService.selectTranslate("__________", {}, "socialWork"),
				columnLabel: of("เขตที่ลงข้อมูล"),
				valueFieldPath: ["admin_area"],
				fieldId: "admin_area",
				width: "120px"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				// cellTemplate: this.clinicActionTemplate,
				pinned: "right"
			}
		];
	}
}
