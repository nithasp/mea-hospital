import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';
import { CompanyStateService } from '@shared/services/global-services/state/company-state.service';
import { filter, finalize, tap } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { PatientWrapperService } from '@shared/services/local-services/wrapper/patient-wrapper.service';
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { UserPreferenceEnum } from '@shared/enums/user-preference.enum';
import { HistoryLogEnum } from "@shared/enums/history-log.enum";
import {
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig,
	IMultipleCheckboxFilterconfig
} from "@shared/models/interfaces/computed/IFilter";
import { FilterEnum } from "@shared/enums/filter.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { IChipSet } from '@ui/chips/chips.interfaces';
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { MatDialog } from '@angular/material/dialog';
import { PaymentTypeDetailDialogWrapperComponent } from "@shared/components/wrapper/payment-type-detail-dialog-wrapper/payment-type-detail-dialog-wrapper.component";
import { MAIN_MENU_ROUTES, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { setNullIfEmpty } from "@shared/functions/utility.functions";
import { OpdAppointmentViewModel } from "@shared/models/view/appointment.view";
import { PatientDetailsModalComponent } from "@shared/components/feature/patient-details-modal/patient-details-modal.component";
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate, getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";

@Component({
  selector: 'app-patient-list-main',
  templateUrl: './patient-list-main.component.html',
  styleUrls: ['./patient-list-main.component.scss'],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class PatientListMainComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild("nameTemplate") nameTemplate: TemplateRef<any>;
	@ViewChild("patientIdTemplate") patientIdTemplate: TemplateRef<any>;
	@ViewChild("citizenPassportTemplate") citizenPassportTemplate: TemplateRef<any>;
	@ViewChild("dobUnknownTemplate") dobUnknownTemplate: TemplateRef<any>;
	@ViewChild("paymentTypeTemplate") paymentTypeTemplate: TemplateRef<any>;
	@ViewChild("ageTemplate") ageTemplate: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	organizationId: string;
	isRowSelectable = false;
  isLoading: boolean = false;
	patientList: PatientViewModel[] = [];
	columns: ITableColumn<PatientViewModel>[] = [];
	isFilterEmpty: boolean = true;
	userPreferenceEnum = UserPreferenceEnum;
	historyLogEnum = HistoryLogEnum;
	filterConfig: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	listingTileEnum = ListingTileEnum;
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	hasWriteAccess = false;
	triggerObs = false;
	totalItems: number = 0;
  pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			orSearches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	isDateFilterApplied = false;

  constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private matDialog: MatDialog,
		private patientWrapperService: PatientWrapperService,
		private companyStateService: CompanyStateService,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
	) {
		super();
	}

  get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	ngOnInit() {
		this.setCompanyId();
    this.initiateComponent();
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.columns = this.allPatientListTableConfig();
		}, TABLE_LOAD_DELAY);
	}

  initiateComponent() {
		this.setDefaultPage(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
		this.checkForPreviousFilters();
	}

  checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientReview].PATIENT_LIST
		);
	}

  private setCompanyId() {
		this.companyStateService.company$
			.pipe(
				filter(company => !!company),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					this.organizationId = response?.idUlid as string;
				}
			});
	}

  setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "id",
							displayValue$: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
							value: "Patient ID"
						},
						{
							id: "firstName",
							displayValue$: this.translocoService.selectTranslate("First Name", {}, "registration"),
							value: "First Name"
						},
						{
							id: "middleName",
							displayValue$: this.translocoService.selectTranslate("Middle Name", {}, "registration"),
							value: "Middle Name"
						},
						{
							id: "lastName",
							displayValue$: this.translocoService.selectTranslate("Last Name", {}, "registration"),
							value: "Last Name"
						},
						{
							id: "mobile",
							displayValue$: this.translocoService.selectTranslate("Contact No.", {}, "registration"),
							value: "Contact No."
						},
						{
							id: "citizenId",
							displayValue$: this.translocoService.selectTranslate("Citizen ID", {}, "registration"),
							value: "Citizen ID"
						},
						{
							id: "passport",
							displayValue$: this.translocoService.selectTranslate("Passport", {}, "registration"),
							value: "Passport"
						},
						{
							id: "nonThaiId",
							displayValue$: this.translocoService.selectTranslate("Non-Thai ID", {}, "registration"),
							value: "Non-Thai ID"
						},
						{
							id: "employeeId",
							displayValue$: this.translocoService.selectTranslate("Employee ID", {}, "registration"),
							value: "Employee ID"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.GROUP_DATE1,
				type: "group_date",
				isGroupControl: true,
				config: {
					changeType: "submit",
					displayType: "radio",
					showSelectionCount: true,
					label$: this.translocoService.selectTranslate("Date Of Birth:", {}, "registration"),
					items: [
						{
							id: "exactDate",
							displayValue$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
							data: {
								label$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("Select Date", {}, "registration")
							}
						},
						{
							id: "dateRange",
							displayValue$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
							data: {
								label$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
								type: "date-range",
								dateRangePlaceholder: {
									startDate$: this.translocoService.selectTranslate("Start Date", {}, "registration"),
									endDate$: this.translocoService.selectTranslate("End Date", {}, "registration")
								}
							}
						}
					]
				} as IFilterGroupDateConfig
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX1,
				type: "multiple_checkbox",
				config: {
					headerText$: this.translocoService.selectTranslate("Payer Type:", {}, "registration"),
					isAsyncData: true,
					isPaginatedData: false,
					changeType: "submit",
					type: MasterDataEnum.PAYMENT_TYPES,
					multiple: true,
					showSelectionCount: true
				} as IMultipleCheckboxFilterconfig
			}
		];
	}

  handleIsFilterEmpty(data: boolean) {
		this.isFilterEmpty = data;
	}

	handleFilters(filterData: IFilterData) {

    const searchText = filterData.groupSelectSearch1.searchText;
		const modifiedSearchText = setNullIfEmpty(searchText as string);
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds || [];

    let fromDob: string | null = null;
		let toDob: string | null = null;
		if (filterData.groupDate1.selectedDateRange) {
			fromDob = filterData.groupDate1.selectedDateRange.begin as string;
			toDob = filterData.groupDate1.selectedDateRange.end as string;
		} else if (filterData.groupDate1.selectedDate) {
			const date = formatDate(filterData.groupDate1.selectedDate, DATE_PAYLOAD_FORMAT);
			fromDob = date;
			toDob = date;
		}

		let fromVisitDatetime: string | null = null;
		let toVisitDatetime: string | null = null;
		if (filterData.groupDate2 && filterData.groupDate2.selectedDateRange) {
			this.isDateFilterApplied = true;
			fromVisitDatetime = getUTCStartOfDay(filterData.groupDate2.selectedDateRange.begin as string);
			toVisitDatetime = getUTCEndOfDay(filterData.groupDate2.selectedDateRange.end as string);
		} else if (filterData.groupDate2 && filterData.groupDate2.selectedDate) {
			this.isDateFilterApplied = true;
			const date = formatDate(filterData.groupDate2.selectedDate, DATE_PAYLOAD_FORMAT);
			fromVisitDatetime = getUTCStartOfDay(date);
			toVisitDatetime = getUTCEndOfDay(date);
		} else {
			this.isDateFilterApplied = false;
		}

    this.pageConfig.q.orSearches = {
			id: selectedItems.includes("id") ? modifiedSearchText : null,
			firstName: selectedItems.includes("firstName") ? modifiedSearchText : null,
			firstName_th: selectedItems.includes("firstName") ? modifiedSearchText : null,
			lastName: selectedItems.includes("lastName") ? modifiedSearchText : null,
			lastName_th: selectedItems.includes("lastName") ? modifiedSearchText : null,
			middleName: selectedItems.includes("middleName") ? modifiedSearchText : null,
			middleName_th: selectedItems.includes("middleName") ? modifiedSearchText : null,
			firstLastName:
				selectedItems.includes("firstName") && selectedItems.includes("lastName") ? modifiedSearchText : null,
			firstLastName_th:
				selectedItems.includes("firstName") && selectedItems.includes("lastName") ? modifiedSearchText : null,
			citizenId: selectedItems.includes("citizenId") ? modifiedSearchText : null,
			passport: selectedItems.includes("passport") ? modifiedSearchText : null,
			nonThaiId: selectedItems.includes("nonThaiId") ? modifiedSearchText : null,
			employeeId: selectedItems.includes("employeeId") ? modifiedSearchText : null,
			mobile: selectedItems.includes("mobile") ? modifiedSearchText : null
		};

    this.pageConfig.q.filters = {
			paymentTypes: (filterData.multipleCheckbox1 as number[]) || [],
			fromDob: fromDob,
			toDob: toDob,
			fromVisitDatetime: fromVisitDatetime,
			toVisitDatetime: toVisitDatetime
		};
		this.handlePageOnFiltersChange(this.pageConfig);

    if(filterData.groupDate1.selectedDate || filterData.groupDate1.selectedDateRange || filterData.groupDate1.selectedItemId || (filterData.multipleCheckbox1) || searchText){
      this.getPatientList();
    } else{
      this.patientList = [];
    }
  }

  checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.PATIENT_REVIEW_PATIENT_LIST_PATIENTS);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
	}

  pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.getPatientList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getPatientList();
	}


  allPatientListTableConfig(): ITableColumn<PatientViewModel>[] {
		return [
      {
				columnLabel: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
				valueFieldPath: null,
				cellTemplate: this.patientIdTemplate,
				fieldId: "id",
				width: "100px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
      {
				columnLabel: this.translocoService.selectTranslate("Employee ID", {}, "registration"),
				valueFieldPath: ["employeeId"],
				fieldId: "employeeId",
				sortable: true,
				clickable: false,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("Patient Name", {}, "registration"),
				valueFieldPath: null,
				fieldId: "firstLastName",
				sortable: true,
				cellTemplate: this.nameTemplate,
				clickable: true,
				show: true,
				disabled: true
			},
      {
				columnLabel: this.translocoService.selectTranslate("Age", {}, "registration"),
				valueFieldPath: null,
				fieldId: "age",
				cellTemplate: this.ageTemplate,
				sortable: true,
				width: "100px",
				clickable: true,
				show: true,
				disabled: false
			},
      {
				columnLabel: this.translocoService.selectTranslate("Date of Birth", {}, "registration"),
				valueFieldPath: null,
				fieldId: "dob",
				width: "100px",
				cellTemplate: this.dobUnknownTemplate,
				clickable: true,
				type: "date",
				show: true
			},
      {
				columnLabel: this.translocoService.selectTranslate("Sex", {}, "registration"),
				valueFieldPath: ["gender"],
				fieldId: "gender",
				sortable: true,
				clickable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate(["Citizen ID/ Passport"], {}, "registration"),
				valueFieldPath: null,
				fieldId: "citizenPassportId",
				cellTemplate: this.citizenPassportTemplate,
				clickable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Non-Thai ID Card", {}, "registration"),
				valueFieldPath: ["nonThaiId"],
				fieldId: "nonThai",
				width: "200px",
				sortable: true,
				clickable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Payer Type", {}, "registration"),
				valueFieldPath: null,
				fieldId: "paymentType",
				cellTemplate: this.paymentTypeTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Action", {}, "registration"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.actionTemplate,
				pinned: "right",
				fixed: true,
				show: true,
				disabled: true
			}
		];
	}

  patientDetailsDialog(patientVisitDetails: OpdAppointmentViewModel) {

		if (patientVisitDetails.isConcealPatient) {
			return;
		}
		this.matDialog
			.open(PatientDetailsModalComponent, {
				autoFocus: false,
				width: "900px",
				height: "462px",
				data: {
					patientId: patientVisitDetails?.idUlid,
					visitData: [patientVisitDetails],
					currentLanguage: this.translocoService.getActiveLang(),
					showFooter: true
				}
			})
			.afterClosed();
	}

  openPaymentTypeDetailDialog(selectedPaymentMethod: IChipSet, patientDetail: PatientViewModel) {
		if (selectedPaymentMethod.value !== PaymentTypeEnum.SELF_PAY_SHORT_CODE) {
			this.matDialog.open(PaymentTypeDetailDialogWrapperComponent, {
				autoFocus: false,
				width: "898px",
				height: "405px",
				data: {
					patientId: patientDetail.idUlid,
					selectedPaymentMethod
				}
			});
		}
	}

  getPatientCount(){
    this.patientWrapperService.getPatientCount(this.organizationId as string, this.pageConfig)
    .pipe(
      this.pickFirstOrUntil()
    )
    .subscribe({
      next: response => {
        this.totalItems = response;
      }
    });
  }

  getPatientList(){
    this.isLoading = true;
    this.getPatientCount();
    this.patientWrapperService.getAllPatients(this.organizationId as string, this.pageConfig)
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => (this.isLoading = false))
    )
    .subscribe({
      next: response => {
        this.patientList = response?.items ?? [];
      }
    });
  }

  navigateToPatientData(data: PatientViewModel) {
		if (data?.patientVisit?.admitRequestId) {
			this.router
				.navigate([`/patient-review/patient-list/${data.idUlid}/${data.patientVisit.admitRequestId}`], {
					relativeTo: this.activatedRoute,
					queryParams: {
						visitId : data.patientVisitIdUlid
					}
				})
		} else {
			this.router
				.navigate([`/patient-review/patient-list/${data.idUlid}`], {
					relativeTo: this.activatedRoute,
					queryParams: {
						visitId : data.patientVisitIdUlid
					}
				})
		}
	}
}
