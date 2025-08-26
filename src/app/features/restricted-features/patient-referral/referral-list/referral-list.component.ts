import { finalize, Observable, of, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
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
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { CustomBaseComponent } from "../../setting/core/components/base/custom-base.component";
import { IHospitalFilters, IReferralFilters } from "../../setting/core/interfaces/base/IFilters";
import { DeviceViewModel } from "../../setting/core/models/views/device.view";
import { DiseaseViewModel } from "../../setting/core/models/views/disease.view";
import { HospitalWrapperService } from "../../setting/core/services/wrapper/hospital-wrapper.service";
import { MasterDataWrapperService } from "../../setting/core/services/wrapper/master-data-wrapper.service";
import { TreatmentRightWrapperService } from "../../setting/core/services/wrapper/treatment-right-wrapper.service";
import { PersonnelInformationSearchModalComponent } from "../../setting/shared-modal/personnel-information-search-modal/personnel-information-search-modal.component";
import { SocialWorkRegisterModalComponent } from "../../social-work/shared-modal/social-work-register-modal/social-work-register-modal.component";
import { PatientReferralViewModel } from "../core/models/views/patient-referral.view";
import { PatientSearchViewModel } from "../core/models/views/patient-search.view";
import { PatientReferralWrapperService } from "../core/services/wrapper/patient-referral-wrapper.service";

import { ReferralRegisterFormModalComponent } from "./referral-register-form-modal/referral-register-form-modal.component";

@Component({
	selector: "app-referral-list",
	templateUrl: "./referral-list.component.html",
	styleUrls: ["./referral-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "patientReferral" }]
})
export class ReferralListComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("clinicActionTemplate") clinicActionTemplate!: TemplateRef<any>;
	@ViewChild("statusReferralTemplate") statusReferralTemplate!: TemplateRef<any>;
	@ViewChild("statusRequisitionTemplate") statusRequisitionTemplate!: TemplateRef<any>;
	@ViewChild("referralActionTemplate") referralActionTemplate!: TemplateRef<any>;
	@ViewChild("forwardingPersonTemplate") forwardingPersonTemplate!: TemplateRef<any>;

	referralData: PatientReferralViewModel[] = [];
	columns: ITableColumn<PatientReferralViewModel>[] = [];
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

	pageConfig: IReferralFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		group_by_forwarding_person: "",
		group_by_status: ""
	};

	currentPDFUrl: SafeResourceUrl | null; // NOTE: for print PDF case 3
	diseaseOption: DiseaseViewModel[] = [];
	devicesOption: DeviceViewModel[] = [];

	searchHospitalOption: any = [];
	pageConfigHospital: IHospitalFilters = {
		group_by_hospital_enabled: "1"
	};

	formatToThaiDate = formatToThaiDate;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private authenticationService: AuthenticationService,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private domSanitizer: DomSanitizer, // NOTE: for print PDF case 3
		private patientReferralWrapperService: PatientReferralWrapperService,
		private treatmentRightWrapperService: TreatmentRightWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private masterDataWrapperService: MasterDataWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPage(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
		this.checkForPreviousFilters();

		this.getHospitalList();
		this.fetchDiseaseOptionMasterData();
		this.fetchDevicesOptionMasterData();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadPatientReferralList();
		}, TABLE_LOAD_DELAY);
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

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC!);
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	getForwardingPerson = () => {
		return this.treatmentRightWrapperService.getRightTypes();
	};

	getStatusType = (pageConfig: IReferralFilters, search: string): Observable<Array<AutoCompleteOption<any>>> => {
		return of([
			{
				id: 1,
				displayValue$: this.translocoService.selectTranslate("Active", {}, "patientReferral"),
				data: null,
				value: "Active"
			},
			{
				id: 2,
				displayValue$: this.translocoService.selectTranslate("Inactive", {}, "patientReferral"),
				data: null,
				value: "Inactive"
			}
		]);
	};

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				isGroupControl: true,
				config: {
					inputType: "text",
					items: [
						{
							id: "forwarding_number",
							displayValue$: this.translocoService.selectTranslate("เลขที่ใบส่งต่อ", {}, "patientReferral"),
							value: "forwarding_number"
						},
						{
							id: "employee_id",
							displayValue$: this.translocoService.selectTranslate("รหัสพนักงาน", {}, "patientReferral"),
							value: "employee_id"
						},
						{
							id: "name",
							displayValue$: this.translocoService.selectTranslate("ชื่อ-นามสกุล", {}, "patientReferral"),
							value: "name"
						}
					]
				} as IFilterGroupSelectSearchConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.getForwardingPerson.bind(this),
					placeholder$: this.translocoService.selectTranslate("บุคคลที่ส่งต่อ", {}, "socialWork"),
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
					placeholder$: this.translocoService.selectTranslate("สถานะใบส่งตัว", {}, "socialWork"),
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
			this.loadPatientReferralList();
		}
	}

	openSearchPatient(
		isEditMode: boolean,
		row?: PatientReferralViewModel,
		isPersonnelInside?: boolean,
		isEmployee?: boolean
	) {
		if (!isEditMode && isPersonnelInside) {
			const dialogRef = this.matDialog
				.open(PersonnelInformationSearchModalComponent, {
					autoFocus: false,
					width: MODAL_WIDTH_SM,
					data: {
						showDiedWarning: false,
						isEmployee
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						if (response) {
							if (response.dataPatientSearch) {
								this.openReferralRegisterForm(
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
			this.openReferralRegisterForm(isEditMode, false, row, undefined, isPersonnelInside, isEmployee);
		}
		// this.hospitalClinicStateService.setClinic(row);
		// this.router.navigate([row.idUlid, "info"], { relativeTo: this.route });
	}
	openReferralRegisterForm(
		isEditMode: boolean,
		isViewMode: boolean,
		row?: PatientReferralViewModel,
		dataPatientSearch?: PatientSearchViewModel,
		isPersonnelInside?: boolean,
		isEmployee?: boolean
	) {
		if (row && row.referral_type && row.referral_type === 3) {
			this.openAccidentReferralModal(
				isEditMode,
				isViewMode,
				row,
				dataPatientSearch,
				row.forwarding_person !== 3,
				row.forwarding_person === 1
			);
		} else {
			const dialogRef = this.matDialog
				.open(ReferralRegisterFormModalComponent, {
					autoFocus: false,
					width: MODAL_WIDTH_LG,
					data: {
						isEditMode,
						isViewMode,
						referralId: row?.id,
						dataPatientSearch,
						isEmployee: isEmployee || row?.forwarding_person === 1,
						isPersonnelInside: isPersonnelInside,
						diseaseOption: this.diseaseOption,
						devicesOption: this.devicesOption
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.loadPatientReferralList();
					}
				});
		}
	}

	openAccidentReferralModal(
		isEditMode: boolean,
		isViewMode: boolean,
		row?: PatientReferralViewModel,
		dataPatientSearch?: PatientSearchViewModel,
		isPersonnelInside?: boolean,
		isEmployee?: boolean
	) {
		const dialogRef = this.matDialog
			.open(SocialWorkRegisterModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_LG,
				data: {
					isEditMode,
					isViewMode,
					referralId: row?.id,
					dataPatientSearch,
					subMenuFor: "accident-referral",
					isPersonnelInside,
					isEmployee,
					isFromReferralModule: true,
					searchHospitalOption: this.searchHospitalOption,
					diseaseOption: this.diseaseOption,
					devicesOption: this.devicesOption
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.loadPatientReferralList();
				}
			});
	}

	handleFilters(filterData: IFilterData) {
		let keyword = filterData.groupSelectSearch1.searchText;
		let selectedItemId = filterData.groupSelectSearch1.selectedItemId;
		let forwaringPerson = filterData.autocompleteInput1 ? filterData.autocompleteInput1.valueOf() : "";
		let forwaringPersontoString = filterData.autocompleteInput1 ? filterData.autocompleteInput1.toString() : "";
		let status = filterData.autocompleteInput2 ? filterData.autocompleteInput2.valueOf() : "";
		let statustoString = filterData.autocompleteInput2 ? filterData.autocompleteInput2.toString() : "";

		keyword = setNullIfEmpty(keyword as string);
		selectedItemId = setNullIfEmpty(selectedItemId as string);
		this.pageConfig = {
			...this.pageConfig,
			search_word: keyword ?? "",
			group_by_forwarding_person: forwaringPerson ? forwaringPersontoString : "",
			group_by_status: status ? statustoString : "",
			search_in: selectedItemId ?? ""
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadPatientReferralList();
	}

	loadPatientReferralList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.patientReferralWrapperService
			.getAllReferralList(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.referralData = response.items;
					this.totalItems = response.total_record ?? 0;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadPatientReferralList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadPatientReferralList();
	}

	printPdf(row: PatientReferralViewModel) {
		const id = row.id;
		this.isLoading = true;
		this.patientReferralWrapperService
			.getReportPdf(id)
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

		// NOTE: ex 1
		// this.patientWrapperService
		// .getDocuments(document.mimeType, SocketDomainEnum.PATIENT, document.fileName)
		// .pipe(
		//   this.pickUntil(),
		//   finalize(() => (item.isSaving = false))
		// )
		// .subscribe({
		//   next: res => {
		//     const fileURL = URL.createObjectURL(res);
		//     window.open(fileURL, "_blank");
		//   }
		// });

		// NOTE: ex 2
		// apiCall = this.patientWrapperService.getDocuments(doc.mimeType, SocketDomainEnum.PATIENT, doc.fileName).pipe(
		// 	map(res => {
		// 		saveAs(res, doc.fileName);
		// 	})
		// );
		// apiCall
		// 	.pipe(
		// 		this.pickUntil(),
		// 		finalize(() => (item.isSaving = false))
		// 	)
		// 	.subscribe({
		// 		next: () => {}
		// 	});

		// NOTE: ex 3
		// this.patientWrapperService
		// 	.getDocuments(PDF_MIME_TYPE, SocketDomainEnum.PATIENT, this.selectedDocument?.fileName as string)
		// 	.pipe(this.pickFirstOrUntil())
		//   .subscribe({
		// 	next: response => {
		// 		const fileURL = URL.createObjectURL(response);
		// 		this.currentPDFUrl = this.domSanitizer.bypassSecurityTrustResourceUrl(fileURL);
		// 		setTimeout(() => {
		// 			const htmlElement: HTMLIFrameElement = window.document.getElementById("print-content") as HTMLIFrameElement;
		// 			htmlElement?.contentWindow?.print();
		// 			htmlElement.contentWindow!.addEventListener("afterprint", evt => {
		// 				this.currentPDFUrl = null;
		// 			});
		// 		}, 1000);
		// 	}
		// });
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
				class: "align-center",
				type: "sequence"
			},
			{
				columnLabel: of("บุคคลที่ส่งต่อ"),
				valueFieldPath: ["forwarding_person"],
				fieldId: "forwarding_person",
				class: "align-center",
				cellTemplate: this.forwardingPersonTemplate
			},
			{
				columnLabel: of("สถานะใบส่งตัว"),
				valueFieldPath: ["status_referral"],
				cellTemplate: this.statusReferralTemplate,
				fieldId: "status_referral"
			},
			{
				columnLabel: of("สถานะใบแจ้งหนี้"),
				valueFieldPath: ["status_requisition"],
				cellTemplate: this.statusRequisitionTemplate,
				fieldId: "status_requisition"
			},
			{
				columnLabel: of("เลขที่ใบส่งต่อ"),
				valueFieldPath: ["forwarding_number"],
				fieldId: "forwarding_number",
				width: "160px"
			},
			{
				columnLabel: of("วันที่ลงทะเบียน"),
				valueFieldPath: ["create_date"],
				fieldId: "create_date",
				width: "96px"
			},
			{
				columnLabel: of("วันที่ออกหนังสือ"),
				valueFieldPath: ["issue_date"],
				fieldId: "issue_date",
				width: "96px"
			},
			{
				columnLabel: of("รหัสพนักงาน"),
				valueFieldPath: ["employee_id"],
				fieldId: "employee_id",
				width: "96px"
			},
			{
				columnLabel: of("ชื่อ-นามสกุล"),
				valueFieldPath: ["name"],
				fieldId: "name",
				width: "160px"
			},
			{
				columnLabel: of("เลขที่บัตรประชาชน"),
				valueFieldPath: ["citizen_id"],
				fieldId: "citizen_id",
				width: "140px"
			},
			{
				columnLabel: of("ประเภท รพ."),
				valueFieldPath: ["hospital_type_text"],
				fieldId: "hospital_type_text"
			},
			{
				columnLabel: of("ส่งตัวไปที่ รพ."),
				valueFieldPath: ["hospital_name"],
				fieldId: "hospital_name",
				width: "96px"
			},
			{
				columnLabel: of("สาเหตุการส่งตัว"),
				valueFieldPath: ["reason"],
				fieldId: "reason",
				width: "120px"
			},
			{
				columnLabel: of("วันที่เข้า รพ."),
				valueFieldPath: ["admitted_date"],
				fieldId: "admitted_date",
				width: "96px"
			},
			{
				columnLabel: of("วันที่ออก รพ./ใบเสร็จ"),
				valueFieldPath: ["discharged_date"],
				fieldId: "discharged_date",
				width: "96px"
			},
			{
				columnLabel: of("ผู้บันทึก"),
				valueFieldPath: ["admin_created"],
				fieldId: "admin_created",
				width: "140px"
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.referralActionTemplate,
				pinned: "right"
			}
		];
	}
}
